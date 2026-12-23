import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MessageSquare, Plus, Search } from 'lucide-react'
import { useApp } from '../../shell/app'
import { go, replaceRoute, useRoute } from '../../shell/route'
import { api, ApiError } from '../../shared/api'
import {
  active,
  clock,
  secs,
  useAutosave,
  useJobs,
  SourcePicker,
  TaskCard,
  WorkBar,
  type Job,
} from '../../shared/work'
import Settings from './ShortsSettings'
import Cutter from './ShortsCutter'
import { patch, type Clip, type Session } from './ShortsModel'
import './Shorts.css'

const back = () => go('bien-tap', { loai: 'shorts' })
export default function Shorts() {
  const { params } = useRoute()
  const id = params.get('shorts')!
  const path = 'edit/shorts/' + encodeURIComponent(id)
  const jobs = useJobs('shorts:' + id)
  const job = jobs.data?.[0]
  const loading = job?.kind === 'shorts-ingest' && job.state !== 'done'
  const session = useQuery({
    queryKey: [path],
    queryFn: () => api<Session>(path),
    enabled: !!jobs.data && !loading,
    gcTime: 0,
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
                if (next.kind === 'shorts-bench') bench.current = next.id
                refresh()
              })
              .catch((e) => setJobError(e.message))
          }
        >
          Thử lại
        </button>
      ) : (
        <TaskCard
          job={job}
          onChange={(next) => {
            if (next.kind === 'shorts-bench') bench.current = next.id
          }}
        />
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
      task={task}
      busy={!!job && active(job)}
      onJob={(job) => {
        if (job.kind === 'shorts-bench') bench.current = job.id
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
  const [doc, setDoc] = useState(data)
  const [issue, error] = useState('')
  const [waiting, wait] = useState('')
  const [topic, setTopic] = useState('')
  const preview = useRef<HTMLCanvasElement>(null)
  const dirty = useRef(new Map<string, Clip>())
  const revision = useRef(data.base)
  const saved = useAutosave<Clip[]>(data.base, async (clips, base, { keepalive }) => {
    const res = await fetch('/v1/' + path, {
      method: 'PATCH',
      keepalive,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base, patches: clips.map(patch) }),
    })
    if (!res.ok) throw new ApiError('Chưa lưu được', res.status)
    const next: Session = await res.json()
    revision.current = next.base
    clips.forEach((c) => {
      if (dirty.current.get(c.id) === c) dirty.current.delete(c.id)
    })
    setDoc((old) => ({
      ...old,
      base: next.base,
      clips: next.clips.map((c) => dirty.current.get(c.id) ?? c),
    }))
    return next
  })
  useEffect(() => {
    // Background completion only changes export status. Keep pending input and its base.
    setDoc((prev) => ({
      ...prev,
      missing: data.missing,
      clips: prev.clips.map((c) => {
        const remote = data.clips.find((x) => x.id === c.id)
        return remote && !dirty.current.has(c.id) && revision.current === data.base
          ? { ...c, status: remote.status }
          : c
      }),
    }))
  }, [data])
  const current = doc.clips.find((c) => c.id === params.get('doan')) ?? doc.clips[0]
  const selected = doc.clips.filter((c) => c.selected).map((c) => c.id)
  function select(id: string) {
    const next = new URLSearchParams(params)
    next.set('doan', id)
    replaceRoute('bien-tap', next)
  }
  function edit(c: Clip, fields: Partial<Clip>) {
    if (waiting && waiting !== 'export' && !waiting.startsWith('bench/')) return
    const next = {
      ...c,
      ...fields,
      ...('selected' in fields ? {} : { status: null }),
    }
    dirty.current.set(c.id, next)
    setDoc((old) => ({
      ...old,
      clips: old.clips.map((item) => (item.id === c.id ? next : item)),
    }))
    saved.change([...dirty.current.values()])
  }
  async function action(route: string, body: object) {
    if (waiting) return
    wait(route)
    error('')
    try {
      await saved.flush()
      if (dirty.current.size) return
      const result = await api<Job | Session>(path + '/' + route, {
        ...body,
        base: revision.current,
      })
      if ('owner' in result) {
        onJob(result)
        return
      }
      saved.reset(result.base)
      revision.current = result.base
      setDoc(result)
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
  return (
    <main className="work" aria-label="Cắt Shorts">
      <WorkBar back="Về Biên tập" title={doc.title} onBack={back}>
        <span className="meta saved">
          {clock(doc.duration)} · {doc.clips.length} đoạn gợi ý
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
          Xuất {selected.length} đoạn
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
      {saved.status === 'conflict' && (
        <p className="work-note" role="alert">
          AI vừa sửa phiên này.
        </p>
      )}
      {doc.missing && (
        <div className="work-note">
          Không còn tệp gốc
          <SourcePicker value={null} onChange={(s) => s && action('replace', { source: s.ref })} />
        </div>
      )}
      <div className="shorts" onBlur={() => void saved.onBlur()}>
        <section className="side" aria-label="Các đoạn gợi ý">
          <div className="side-head">
            <label className="search">
              <Search />
              <input
                type="search"
                aria-label="Tìm đoạn khác"
                placeholder="Tìm đoạn nói về…"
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
                  <p>{c.quote}</p>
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
            <button
              className="btn quiet"
              style={{ margin: '8px 12px' }}
              disabled={!!waiting || doc.duration < 1}
              onClick={() =>
                action('add', {
                  start: manualStart,
                  end: Math.min(doc.duration, manualStart + 30),
                })
              }
            >
              <Plus />
              Tự chọn đoạn
            </button>
          </div>
        </section>
        {current && (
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
