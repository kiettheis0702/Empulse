import { useEffect, useState, useRef, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CircleAlert,
  CircleCheck,
  Clapperboard,
  Flag,
  Image,
  MessageSquare,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react'
import { api } from '../../shared/api'
import { type Plan, type Render, Approved, costs, Frames, Progress, Quality } from './BuildStatus'
import { FieldSelect } from '../../shared/FieldSelect'

import { go } from '../../shell/route'
import type { Session } from './model'

type Props = {
  session: Session
  ask: (text: string) => void
  accept: (s: Session) => void
}

export default function Final({ session, ask, accept }: Props) {
  const url = 'videos/' + session.slug
  const client = useQueryClient()
  const rev = session.revisions.find((r) => r.id === session.approved)

  const [preview, setPreview] = useState(false)
  const [scene, select] = useState('')
  const [issue, error] = useState('')
  const [modal, show] = useState(false)
  const [pending, wait] = useState(false)
  const [consent, agree] = useState('')
  const [texts, edit] = useState<string[]>([])
  const [checked, tick] = useState<string[]>([])
  const [adding, add] = useState(false)
  const [draft, type] = useState('')
  const savedSelection = useRef<string[]>([])
  const status = useQuery({
    queryKey: ['create', 'renders', url],
    enabled: !!session.source,
    queryFn: () => api<{ jobs: Render[] }>(url),
    refetchInterval: (q) =>
      q.state.data?.jobs.some((j) => ['queued', 'running', 'approval'].includes(j.state)) ? 1000 : false,
  })
  const job = status.data?.jobs?.at(-1)
  const busy = job && ['queued', 'running', 'approval'].includes(job.state)
  async function inspect() {
    const res = await fetch('/v1/' + url + '/check', { method: 'POST' })
    const data = await res.json()
    if (!res.ok) throw Error(data.detail)
    return data as Plan
  }
  const check = useQuery({
    queryKey: ['create', 'check', url, session.source],
    enabled: !!session.source,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 1000,
    queryFn: inspect,
  })
  const plan = check.data
  useEffect(() => {
    if (plan) {
      edit(plan.openings)
      tick(savedSelection.current.length ? savedSelection.current : plan.openings.slice(0, 1))
      savedSelection.current = []
      agree('')
    }
  }, [plan?.digest])
  if (!plan)
    return (
      <div className="work-note" role="status">
        {!session.source ? 'Chưa có bản nháp đã chốt' : check.error?.message || 'Kiểm tra trước khi dựng'}
        {check.error && (
          <button className="btn quiet" onClick={() => check.refetch()}>
            Kiểm lại
          </button>
        )}
      </div>
    )
  const { qa, undrawn, digest } = plan
  const calls = checked.length >= 2 ? (plan.hook_calls ?? plan.calls) : plan.calls
  const signature = JSON.stringify({ digest, ticket: plan.ticket, calls, preview, scene, checked })
  const needs = calls.length > 0 && consent !== signature
  const changed =
    checked.length > 1 ? JSON.stringify(checked) !== JSON.stringify(plan.openings) : checked[0] !== plan.openings[0]
  const disabled = !!busy || pending || check.isFetching
  async function build() {
    if (!plan || disabled || undrawn || needs || !checked.length) return
    error('')
    wait(true)
    agree('')
    try {
      let current = plan
      if (changed) {
        const next = await api<Session>(url + '/hooks', {
          digest,
          texts: checked,
        })
        savedSelection.current = checked
        current = await client.fetchQuery({
          queryKey: ['create', 'check', url, next.source],
          queryFn: inspect,
          retry: false,
        })
        accept(next)
        if ((current.hook_calls ?? current.calls).length || current.undrawn) {
          error('Kế hoạch đã thay đổi. Hãy kiểm tra lại chi phí.')
          return
        }
      }
      await api(url + '/build', {
        preview,
        scenes: scene ? [scene] : [],
        hooks: checked.length >= 2,
        consent: {
          digest: current.digest,
          ticket: current.ticket,
          calls: checked.length >= 2 ? (current.hook_calls ?? current.calls) : current.calls,
        },
      })
      await status.refetch()
      if (current.ticket) void check.refetch()
    } catch (e) {
      error((e as Error).message)
    } finally {
      wait(false)
    }
  }
  function row(
    title: string,
    note: string,
    kind: 'ok' | 'fix' | 'wait' | 'cost',
    button: string,
    click: () => void,
    more?: ReactNode,
  ) {
    const Icon = {
      ok: CircleCheck,
      fix: TriangleAlert,
      wait: Flag,
      cost: CircleAlert,
    }[kind]
    return (
      <div className="check-row">
        <Icon className={'state-' + (kind === 'cost' ? 'fix' : kind)} />
        <div>
          <strong>{title}</strong>
          <p className="meta">{note}</p>
        </div>
        {button && (
          <button className="btn quiet" disabled={disabled} onClick={click}>
            {button}
          </button>
        )}
        {more}
      </div>
    )
  }
  function again() {
    agree('')
    void check.refetch()
  }
  const title = preview ? 'Dựng bản thử' : 'Dựng bản cuối'
  const count = session.notes.filter((n) => n.revision_id === rev?.id && n.status === 'open').length
  const warning = qa.ok
    ? 'Không có chữ đè hình.' + (qa.count ? ' Đã kiểm ' + qa.count + ' khung ở 3 cỡ màn hình.' : '')
    : qa.missing
      ? 'Chưa có hình để kiểm tra.'
      : qa.issue
        ? 'Cảnh ' + qa.scene + ': ' + qa.issue
        : qa.output
  return (
    <div className="work-scroll">
      <div className="final">
        <div>
          <section aria-label="Kiểm tra trước khi dựng">
            <h2 style={{ marginBottom: 10 }}>Kiểm tra trước khi dựng</h2>
            <div className="checks">
              {undrawn
                ? row(
                    'Hình chuyển động',
                    'Video này chưa có hình thật, mới có khung tạm. AI sẽ vẽ hình theo bản nháp đã chốt, xong thì quay lại đây để dựng.',
                    'fix',
                    '',
                    again,
                    <div className="more">
                      <button
                        className="btn-primary"
                        onClick={() => ask('Vẽ hình chuyển động theo bản nháp đã chốt.')}
                      >
                        <MessageSquare />
                        Nhờ AI vẽ hình
                      </button>
                    </div>,
                  )
                : row(
                    'Hình chuyển động',
                    'Đã có hình riêng cho cả ' + plan.scenes.length + ' cảnh.',
                    'ok',
                    '',
                    again,
                  )}
              {row(
                'Chi phí',
                costs({ ...plan, calls }),
                calls.length ? 'cost' : 'ok',
                'Tính lại',
                again,
                calls.length > 0 && (
                  <div className="more">
                    <label className="choice">
                      <input
                        className="form-check"
                        type="checkbox"
                        checked={!needs}
                        disabled={disabled}
                        onChange={(e) => agree(e.target.checked ? signature : '')}
                      />
                      <span>Tôi đồng ý trả phí cho lần dựng này</span>
                    </label>
                  </div>
                ),
              )}
              {row(
                'Chữ và vùng an toàn',
                warning,
                qa.ok ? 'ok' : 'fix',
                'Kiểm lại',
                again,
                !qa.ok && !qa.missing && (
                  <div className="more under">
                    {!!qa.frames?.length && (
                      <button className="btn quiet" onClick={() => show(true)}>
                        <Image />
                        Xem ảnh lỗi
                      </button>
                    )}
                    <button className="btn quiet" onClick={() => ask(warning)}>
                      <MessageSquare />
                      Nhờ AI sửa
                    </button>
                  </div>
                ),
              )}
              {row(
                'Câu mở đầu',
                'Thử vài câu mở đầu khác, phần thân giữ nguyên.',
                'wait',
                'Thêm câu',
                () => add(true),
                <div className="more openings">
                  {texts.map((t, i) => (
                    <label key={i} className="choice">
                      <input
                        className="form-check"
                        type="checkbox"
                        checked={checked.includes(t)}
                        disabled={disabled}
                        onChange={(e) => {
                          agree('')
                          select('')
                          tick(e.target.checked ? [...checked, t] : checked.filter((x) => x !== t))
                        }}
                      />
                      <span>{t}</span>
                    </label>
                  ))}
                  {adding && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!draft.trim() || texts.includes(draft.trim())) return
                        edit([...texts, draft.trim()])
                        tick([...checked, draft.trim()])
                        select('')
                        type('')
                        add(false)
                      }}
                    >
                      <input
                        className="field"
                        aria-label="Câu mở đầu"
                        value={draft}
                        onChange={(e) => type(e.target.value)}
                      />
                      <button className="btn quiet">Thêm câu</button>
                    </form>
                  )}
                </div>,
              )}
            </div>
          </section>
          {issue && (
            <p className="work-note" role="alert">
              {issue}
            </p>
          )}
          {busy ? (
            <Progress
              job={job}
              stop={async () => {
                try {
                  await api(url + '/jobs/' + job.job_id + '/cancel', {})
                  await status.refetch()
                } catch (e) {
                  error((e as Error).message)
                }
              }}
            />
          ) : (
            <section aria-label="Dựng video">
              <h2 style={{ marginBottom: 10 }}>Dựng video</h2>
              {job && ['failed', 'interrupted'].includes(job.state) && (
                <div style={{ marginBottom: 12 }}>
                  <div className="task" role="alert" data-failed="true">
                    <span>
                      <strong>Dựng chưa xong</strong>
                      <br />
                      <span className="meta">{job.reason || 'Bị ngắt'}</span>
                    </span>
                    <div className="actions">
                      <button className="btn quiet" onClick={build} disabled={needs || undrawn}>
                        <RefreshCw />
                        Thử lại
                      </button>
                      <button className="btn quiet" onClick={() => ask(job.reason)}>
                        <MessageSquare />
                        Nhờ AI xử lý
                      </button>
                    </div>
                    <details>
                      <summary>Chi tiết lỗi</summary>
                      <pre>{job.reason}</pre>
                    </details>
                  </div>
                </div>
              )}
              {job?.state === 'done' && (
                <button className="btn quiet" onClick={() => go('video', { key: session.slug })}>
                  Kho video
                </button>
              )}
              <Quality
                aspect={session.aspect}
                preview={preview}
                select={(p) => {
                  agree('')
                  setPreview(p)
                }}
              />
              <div className="start-actions" style={{ marginTop: 16 }}>
                <button
                  className={undrawn ? 'btn quiet' : 'btn-primary'}
                  disabled={undrawn || disabled || !checked.length}
                  aria-disabled={needs || undefined}
                  onClick={build}
                >
                  <Clapperboard />
                  {title}
                </button>
                <FieldSelect
                  aria-label="Chọn"
                  value={scene}
                  disabled={checked.length > 1}
                  onChange={(e) => {
                    agree('')
                    select(e.target.value)
                  }}
                >
                  <option value="">Cả video</option>
                  {plan.scenes.map((id, i) => (
                    <option key={id} value={id}>
                      Chỉ cảnh {i + 1}
                    </option>
                  ))}
                </FieldSelect>
              </div>
            </section>
          )}
        </div>
        {rev && <Approved session={session} rev={rev} count={count} />}
        {modal && qa.frames && <Frames scene={qa.scene} frames={qa.frames} close={() => show(false)} />}
      </div>
    </div>
  )
}
