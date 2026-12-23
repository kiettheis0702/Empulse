import { Fragment, useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, MessageSquare, Sparkles } from 'lucide-react'
import { api } from '../../shared/api'
import { active, getSource, useAutosave, useJobs, WorkBar, TaskCard, type Job } from '../../shared/work'
import { useApp } from '../../shell/app'
import { go, replaceRoute, useRoute } from '../../shell/route'
import { form, patch, path, type Session, type Form, type Scene } from './model'
import Start from './Start'
import Script from './Script'
import Rough from './Rough'
import Final from './Final'
import './Script.css'
import './Rough.css'
import './Final.css'
import './Narrow.css'

export default function Create() {
  const { params } = useRoute()
  const slug = params.get('du-an') || ''
  const q = useQuery({
    queryKey: ['create', slug, 'initial'],
    queryFn: () => api<Session>(path(slug)),
    enabled: !!slug,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
  return (
    <main className="work" aria-label="Dựng mới">
      {!slug ? (
        <Start params={params} />
      ) : q.data ? (
        <Project key={slug} initial={q.data} params={params} />
      ) : (
        <p className="work-note" role="status">
          {q.error?.message || 'Đang đọc'}
        </p>
      )}
    </main>
  )
}

function Project({ initial, params }: { initial: Session; params: URLSearchParams }) {
  const { slug } = initial
  const url = path(slug)
  const backup = 'create.pending.' + slug
  const [recover] = useState<{ base: string; doc: Form } | null>(() =>
    JSON.parse(sessionStorage.getItem(backup) || 'null'),
  )
  const [data, set] = useState(initial)
  const [doc, write] = useState(recover?.doc ?? form(initial))
  const [issue, error] = useState('')
  const [waiting, wait] = useState(false)
  const [choice, choose] = useState('')
  const { startChat } = useApp()
  const step = params.get('buoc') || 'kich-ban'
  const rev = data.revisions.find((r) => r.id === choice) ?? data.revisions[0]
  const jobs = useJobs('create:' + slug)
  const job = jobs.data?.find?.((j) => j.kind === 'animatic')
  const shot = jobs.data?.find?.((j) => j.kind === 'shot')
  const dirty = useRef<Form | null>(recover?.doc ?? null)
  // A recovered edit still belongs to the version the user typed against.
  const server = useRef({ ...initial, base: recover?.base ?? initial.base })
  const fresh = useRef(0)
  const save = useAutosave<Form>(recover?.base ?? initial.base, async (next, base, { keepalive }) => {
    const result = await patch(slug, base, next, keepalive)
    fresh.current++
    server.current = result
    set(result)
    if (dirty.current === next) {
      dirty.current = null
      sessionStorage.removeItem(backup)
    } else sessionStorage.setItem(backup, JSON.stringify({ doc: dirty.current, base: result.base }))
    return result
  })
  function change(next: Form) {
    dirty.current = next
    write(next)
    save.change(next)
    sessionStorage.setItem(backup, JSON.stringify({ base: server.current.base, doc: next }))
  }
  useEffect(() => {
    if (recover) save.change(recover.doc)
    function warn(e: BeforeUnloadEvent) {
      if (dirty.current) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [])
  function accept(result: Session, discard = false) {
    if ((!discard && dirty.current) || !save.reset(result.base)) return
    if (discard) {
      sessionStorage.removeItem(backup)
      dirty.current = null
    }
    fresh.current++
    server.current = result
    set(result)
    write(form(result))
  }
  async function reloadDraft() {
    const pending = dirty.current
    wait(true)
    error('')
    try {
      const result = await api<Session>(url)
      if (pending !== dirty.current) return
      accept(result, true)
      const selected = params.get('canh')
      if (selected && selected !== '-1' && !result.scenes.some((x) => x.id === selected))
        navigate(step, result.scenes[0]?.id ?? '-1')
    } catch (e) {
      error((e as Error).message)
    } finally {
      wait(false)
    }
  }
  function importSource() {
    void run(async () => {
      const current = server.current
      const result = await api<Session>(url + '/reimport', { base: current.base, source: current.latest })
      accept(result)
    })
  }
  useEffect(() => {
    let stopped = false
    async function refresh() {
      if (document.hidden || dirty.current || waiting) return
      const token = ++fresh.current
      try {
        const result = await api<Session>(url)
        if (!stopped && fresh.current === token && !dirty.current) accept(result)
      } catch (e) {
        if (!stopped) error((e as Error).message)
      }
    }
    const timer = setInterval(refresh, 3000)
    if (job?.state === 'done') void refresh()
    return () => {
      stopped = true
      clearInterval(timer)
    }
  }, [job?.state, waiting])
  useEffect(() => {
    if (shot?.state !== 'done' || !shot.result) return
    const key = 'create.shot.' + slug
    if (sessionStorage.getItem(key) !== shot.id) return
    let cancelled = false
    getSource(String(shot.result.ref))
      .then((file) => {
        if (cancelled) return
        sessionStorage.removeItem(key)
        const scene = shot.result?.scene
        change({
          ...doc,
          scenes: doc.scenes.map((x) =>
            x.id === scene && x.mode === 'web'
              ? {
                  ...x,
                  ref: file.ref,
                  name: file.name,
                  src: file.poster ?? undefined,
                  mode: 'tep',
                  review: 'pending',
                }
              : x,
          ),
        })
      })
      .catch((e) => error(e.message))
    return () => {
      cancelled = true
    }
  }, [shot, doc])
  function navigate(buoc: string, canh?: string) {
    const next = new URLSearchParams(params)
    next.set('buoc', buoc)
    if (canh) next.set('canh', canh)
    replaceRoute('dung-moi', next)
  }
  async function run(fn: () => Promise<void>) {
    if (waiting) return
    wait(true)
    error('')
    try {
      await save.flush()
      if (!dirty.current) {
        await fn()
        return true
      }
    } catch (e) {
      error((e as Error).message)
    } finally {
      wait(false)
    }
  }
  function render() {
    void run(async () => {
      await api(url + '/animatic', {})
      choose('')
      await jobs.refetch()
      navigate('nhap')
    })
  }
  function capture(s: Scene) {
    void run(async () => {
      const j = await api<Job>(url + '/shot', {
        scene: s.id,
        url: s.link ?? '',
      })
      sessionStorage.setItem('create.shot.' + slug, j.id)
      await jobs.refetch()
    })
  }
  function action(op: string, fields: Record<string, unknown> = {}) {
    return run(async () => {
      const result = await api<Session>(url + '/actions/' + op, {
        base: server.current.base,
        source: server.current.source,
        revision: rev.id,
        ...fields,
      })
      accept(result)
      if (op === 'approve') navigate('dung')
    })
  }
  function ask(text: string) {
    void run(() =>
      startChat({
        slug,
        title: doc.title,
        text: text + ' Đọc projects/' + slug + '/preprod.json nếu có và project.json trước khi sửa.',
      }),
    )
  }
  const steps = [
    [
      'kich-ban',
      'Kịch bản',
      doc.scenes.filter((x) => x.review === 'approved').length + '/' + doc.scenes.length + ' cảnh đã chốt',
    ],
    ['nhap', 'Bản nháp', rev ? 'Bản ' + rev.number : 'Chưa dựng'],
    ['dung', 'Dựng', data.trial ? 'Có bản thử' : data.built ? 'Đã dựng' : 'Chưa dựng'],
  ]
  const running = job && active(job)
  return (
    <>
      <WorkBar back="Về Dựng mới" onBack={() => go('dung-moi')} title={doc.title}>
        {save.status === 'error' && (
          <span role="alert">
            Chưa lưu được{' '}
            <button className="btn quiet" onClick={save.retry}>
              Thử lại
            </button>
          </span>
        )}
        <nav className="steps" aria-label="Các bước">
          {steps.map(([id, label, n], i) => (
            <Fragment key={id}>
              {i > 0 && <ChevronRight />}
              <button aria-current={step === id ? 'step' : undefined} onClick={() => run(async () => navigate(id))}>
                {label}
                <small>{n}</small>
              </button>
            </Fragment>
          ))}
        </nav>
        <button
          className="btn quiet"
          title="Nhờ AI"
          aria-label="Nhờ AI"
          onClick={() => ask('Giúp tôi sửa kịch bản.')}
        >
          <MessageSquare />
          <span className="btn-text">Nhờ AI</span>
        </button>
        {step === 'kich-ban' ? (
          <button className="btn-primary" disabled={waiting || running} onClick={render}>
            Dựng bản nháp
          </button>
        ) : step === 'nhap' ? (
          <button className="btn-primary" disabled={waiting || !rev || running} onClick={() => action('approve')}>
            Chốt bản này
          </button>
        ) : null}
      </WorkBar>
      {save.status === 'conflict' ? (
        <div className="work-note" role="status">
          <Sparkles aria-hidden />
          AI vừa sửa kịch bản này trong Trò chuyện. Nội dung bạn đang gõ vẫn còn ở đây.
          <button className="btn quiet" disabled={waiting} onClick={reloadDraft}>
            Xem bản mới
          </button>
          {issue}
        </div>
      ) : data.changed ? (
        <div className="work-note" role="status">
          Kịch bản gốc đã đổi ngoài Studio.
          <button className="btn quiet" disabled={waiting} onClick={importSource}>
            Lấy kịch bản mới
          </button>
          {issue}
        </div>
      ) : (
        (issue || data.busy) && (
          <p className="work-note" role="status">
            {issue || 'AI đang sửa dự án này.'}
          </p>
        )
      )}
      {step === 'nhap' ? (
        <Rough session={data} rev={rev} choose={choose} action={action} render={render} job={job} />
      ) : step === 'dung' ? (
        <Final session={data} ask={ask} accept={accept} />
      ) : (
        <>
          {shot && <TaskCard job={shot} onChange={(j) => sessionStorage.setItem('create.shot.' + slug, j.id)} />}
          <Script
            doc={doc}
            change={change}
            selected={params.get('canh')}
            select={(id) => navigate('kich-ban', id)}
            blur={() => {
              if (save.status === 'dirty') void save.onBlur()
            }}
            shot={capture}
            locked={!!data.rhythm}
          />
        </>
      )}
    </>
  )
}
