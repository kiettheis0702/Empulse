import { LookFilters } from '../../shared/work/LookFilters'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { MessageSquare, Sparkles, CircleCheck, FileX2 } from 'lucide-react'
import { useApp } from '../../shell/app'
import { go } from '../../shell/route'
import { api } from '../../shared/api'
import { active, TaskCard, useJobs, WorkBar, type Job, type Source } from '../../shared/work'
import { FileChoice, useShelf } from './Fields'
import {
  clamp,
  clips,
  layout,
  locate,
  remove,
  replace,
  split,
  type Lane,
  type Selection,
  type Session,
} from './model'
import { Timeline, Menu } from './Timeline'
import { Preview, PreviewPoster } from './Preview'
import { Properties } from './Properties'
import { useDocument } from './useDocument'
import { useTranscript, exportMessage } from './editJobs'
import './Stage.css'
import './Bench.css'

const stamp = (time: number) =>
  new Date(time * 1000).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
const back = () => go('bien-tap')
export default function Bench({ id }: { id: string }) {
  const path = 'edit/sessions/' + encodeURIComponent(id)
  const owner = 'edit:' + id
  const jobs = useJobs(owner)
  const client = useQueryClient()
  const doc = useQuery({
    queryKey: ['edit-doc', id],
    queryFn: () => api<Session>(path),
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchInterval: (q) => (q.state.data?.preparing && jobs.data?.[0]?.state === 'done' ? 800 : false),
  })
  const list = Array.isArray(jobs.data) ? jobs.data : []
  const job = list.find(active) || list[0]
  const refresh = () => void client.invalidateQueries({ queryKey: ['work', 'jobs', owner] })
  if (doc.data?.project)
    return (
      <Editor
        transcript={list.find((j) => j.kind === 'edit-captions')}
        initial={doc.data}
        path={path}
        job={job}
        refresh={refresh}
      />
    )
  return (
    <main className="work" aria-label="Bàn dựng">
      <WorkBar back="Về Biên tập" onBack={back} title={doc.data?.title || 'Bàn dựng'} />
      {job && (
        <div className="running">
          <TaskCard job={job.state === 'cancelled' ? { ...job, state: 'interrupted' } : job} />
        </div>
      )}
      {doc.data?.preparing && job && active(job) && (
        <div className="stage-screen">
          <PreviewPoster poster={doc.data.poster} />
        </div>
      )}
      {(doc.error || jobs.error) && <p role="alert">{(doc.error || jobs.error)?.message}</p>}
    </main>
  )
}
function Editor({
  initial,
  path,
  transcript,
  job,
  refresh,
}: {
  initial: Session
  path: string
  transcript?: Job
  job?: Job
  refresh: () => void
}) {
  const { meta, history, change, accept, newer, error, setError, register, save, flush } = useDocument(
    path,
    initial,
    refresh,
  )
  const { startChat } = useApp()
  const shelf = useShelf(),
    p = history.present
  const captions = useTranscript(path, transcript, p, change, flush, refresh, setError)
  const timing = useMemo(() => layout(p.segments), [p.segments])
  const list = useMemo(() => clips(p, shelf, meta.assets), [p, shelf, meta.assets])
  const [selected, select] = useState<Selection | undefined>({
    lane: 'film',
    i: 0,
  })
  const [panel, setPanel] = useState('doan')
  const [choice, choose] = useState('')
  const [now, seek] = useState(0),
    [playing, play] = useState(false)
  const [busy, setBusy] = useState(false)
  const c = list.find((c) => c.lane === selected?.lane && c.i === selected.i)
  const missing = meta.missing[0]
  const chooseClip = useCallback((s: Selection) => {
    select(s)
    setPanel('doan')
  }, [])
  const jump = useCallback(
    (t: number) => {
      play(false)
      seek(clamp(t, 0, timing.total))
    },
    [timing],
  )
  function cut() {
    change(split(p, now))
  }
  function del() {
    if (c) {
      const next = remove(p, c)
      change(next)
      select({ lane: 'film', i: locate(layout(next.segments).starts, now) })
    }
  }
  function add(lane: string) {
    const start = Math.max(0, Math.min(now, timing.total - 0.2))
    const duration = Math.min(2.6, timing.total - start)
    let i = 0
    if (lane === 'insert') return choose('add')
    if (lane === 'text') {
      i = p.callouts.length
      change({
        ...p,
        callouts: [
          ...p.callouts,
          {
            index: i + 1,
            timeline_start: start,
            duration,
            title: '',
            subtitle: '',
            style: 'glass-gold',
          },
        ],
      })
    } else if (lane === 'fx') {
      i = p.vfx_cues.length
      change({
        ...p,
        vfx_cues: [
          ...p.vfx_cues,
          {
            index: i + 1,
            time: start,
            duration: Math.min(1, duration),
            effect: 'impact_shake',
            intensity: 0.6,
          },
        ],
      })
    } else if (lane === 'sfx') {
      i = p.sfx_cues.length
      const s = shelf.sounds[0]
      if (!s) return setError('Chưa đọc được danh sách.')
      change({
        ...p,
        sfx_cues: [...p.sfx_cues, { time: start, sfx_id: s.id, gain: s.gain }],
      })
    }
    chooseClip({ lane: lane as Lane, i })
  }
  function pick(s: Source) {
    if (choice === 'missing') {
      const end = Math.max(...p.segments.filter((x) => (x.source || p.source) === missing).map((x) => x.end))
      if (s.duration != null && s.duration + 0.001 < end)
        return setError('Tệp mới ngắn hơn phần đã dùng. Hãy chọn tệp dài hơn.')
      register(s)
      change({
        ...p,
        source: p.source === missing ? s.ref : p.source,
        segments: p.segments.map((v) => (v.source === missing ? { ...v, source: s.ref } : v)),
        brolls: p.brolls.map((b) => (b.path === missing ? { ...b, path: s.ref } : b)),
        music_path: p.music_path === missing ? s.ref : p.music_path,
      })
    } else {
      register(s)
      const i = choice === 'add' ? p.brolls.length : c!.i
      const start = Math.min(now, timing.total - 0.2)
      change({
        ...p,
        brolls:
          choice === 'add'
            ? [
                ...p.brolls,
                {
                  index: i + 1,
                  path: s.ref,
                  timeline_start: start,
                  duration: Math.min(2.4, timing.total - start),
                  mode: 'fullscreen',
                  label: '',
                },
              ]
            : replace(p.brolls, i, { path: s.ref }),
      })
      chooseClip({ lane: 'insert', i })
    }
  }
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  keys.current = (e) => {
    if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable],dialog') || choice) return
    const ctrl = e.ctrlKey || e.metaKey
    const key = e.key.toLowerCase()
    if (ctrl && key === 'z') change(e.shiftKey ? 'redo' : 'undo')
    else if (ctrl && key === 'y') change('redo')
    else if (ctrl || e.altKey) return
    else if (key === 's') cut()
    else if (key === 'delete') del()
    else if (key === 'escape') {
      select(undefined)
      play(false)
    } else if (key === ' ') {
      if (now >= timing.total) seek(0)
      play(!playing)
    } else if (key === 'arrowleft' || key === 'arrowright')
      jump(now + (key === 'arrowleft' ? -1 : 1) * (e.shiftKey ? 1 : 1 / p.fps))
    else return
    e.preventDefault()
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => keys.current(e)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (now > timing.total) jump(timing.total)
  }, [now, timing.total])
  async function run(format: string) {
    setBusy(true)
    try {
      const base = await flush()
      if (!base) return
      await api(path + (format === 'mp4' ? '/render' : '/export'), {
        base,
        format,
      })
      refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const client = useQueryClient()
  useEffect(() => {
    if (job?.state === 'done' && job.kind === 'edit-render') {
      void api('videos-library/refresh', {})
        .then(() => client.invalidateQueries({ queryKey: ['videos-library'] }))
        .catch(() => {})
    }
  }, [job?.id, job?.state])
  const running = job && active(job)
  const result = job?.result
  return (
    <main className="work" aria-label="Bàn dựng" onBlur={newer ? undefined : save.onBlur}>
      <WorkBar back="Về Biên tập" onBack={back} title={meta.title}>
        <span className="meta saved" role="status">
          {save.status === 'error' ? (
            <>
              Chưa lưu được{' '}
              <button className="btn quiet" onClick={save.retry}>
                Thử lại
              </button>
            </>
          ) : save.status === 'conflict' ? (
            'Chưa lưu được'
          ) : save.status === 'dirty' || save.status === 'saving' ? (
            'Đang lưu…'
          ) : (
            'Đã lưu lúc ' + stamp(meta.updated)
          )}
        </span>
        <button
          className="btn quiet"
          title="Nhờ AI"
          aria-label="Nhờ AI"
          onClick={async () => {
            if (await flush())
              await startChat({
                title: meta.title,
                text:
                  'Chỉnh bản dựng ' +
                  meta.title +
                  ' trong work/edits/' +
                  path.split('/').at(-1) +
                  '/edit-project.json. ',
              })
          }}
        >
          <MessageSquare />
          <span className="btn-text">Nhờ AI</span>
        </button>
        <Menu out choose={run} />
        <button className="btn-primary" disabled={busy || !!running || !!missing} onClick={() => run('mp4')}>
          Dựng video
        </button>
      </WorkBar>
      {error && (
        <div className="work-note" role="alert">
          {error}
        </div>
      )}
      {newer ? (
        <div className="work-note" role="status">
          <Sparkles />
          AI vừa sửa bản dựng này trong Trò chuyện.
          <button className="btn quiet" onClick={accept}>
            Xem bản mới
          </button>
        </div>
      ) : missing ? (
        <div className="work-note" role="alert">
          <FileX2 />
          Không còn tệp gốc {meta.assets[missing]?.name}. Các chỉnh sửa vẫn được giữ.
          <button className="btn quiet" onClick={() => choose('missing')}>
            Chọn lại tệp
          </button>
        </div>
      ) : job && (running || job.state === 'failed' || job.state === 'interrupted') ? (
        <div className="running">
          <TaskCard job={job} />
        </div>
      ) : job?.state === 'done' && result?.key ? (
        <div className="work-note" role="status">
          <CircleCheck />
          Đã dựng xong lúc {stamp(job.finished_at!)}.
          <button className="btn quiet" onClick={() => go('video', { key: String(result.key) })}>
            Xem trong Kho video
          </button>
        </div>
      ) : job?.state === 'done' && job.kind === 'edit-export' ? (
        <div className="work-note" role="status">
          <CircleCheck />
          {exportMessage(job.result)}
          {result?.url ? (
            <a className="btn quiet" href={String(result.url)} download>
              Tải về
            </a>
          ) : null}
        </div>
      ) : null}
      <LookFilters looks={shelf.looks} />
      <div className="bench">
        <Preview
          {...{ p, shelf, now, seek, play, playing, timing }}
          assets={meta.assets}
          missing={meta.missing}
          pending={meta.pending}
        />
        <Properties
          pending={meta.pending}
          {...captions}
          stop={() => play(false)}
          playing={playing}
          {...{ path, p, c, now, shelf, panel, setPanel, change, register }}
          assets={meta.assets}
          seek={jump}
          remove={del}
          choose={() => choose('swap')}
        />
        <Timeline
          {...{ p, selected, now, playing, add, cut }}
          clips={list}
          assets={meta.assets}
          total={timing.total}
          windows={meta.windows}
          seek={jump}
          select={chooseClip}
          commit={change}
          remove={del}
          undo={history.past.length ? () => change('undo') : undefined}
          redo={history.future.length ? () => change('redo') : undefined}
        />
      </div>
      {choice && (
        <FileChoice
          accept={
            choice === 'missing' && p.source === missing
              ? 'video/*'
              : choice === 'missing' && p.music_path === missing
                ? 'audio/*'
                : undefined
          }
          onPick={pick}
          close={() => choose('')}
        />
      )}
    </main>
  )
}
