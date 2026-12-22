import { displayScript, displayVoice, joinMeta } from '../../shared/display'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, AudioLines, Headphones, Eye, EyeOff, Pause, Play } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useApp } from '../../shell/app'
import { go, useRoute } from '../../shell/route'
import { api, rankVoices, time, type Voice } from '../../shared/api'
import { checkVoices, createMissing, sessionPath, type Item, type Label, type Session } from './api/compare'
import { usePlayback } from '../../shared/Player'
import { FieldSelect } from '../../shared/FieldSelect'
import { PageState } from '../../shell/PageState'
import './Compare.css'

function Prepare({ first }: { first: string }) {
  const { jobs } = useApp()
  const cache = useQueryClient()
  const library = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
  })
  const voices = rankVoices(library.data?.voices ?? []).filter((v) => v.status !== 'retired')
  const text = sessionStorage.getItem('viv.draft') ?? ''
  const [missing, setMissing] = useState(false)
  const [other, setOther] = useState('')
  const [progress, report] = useState('')
  const controller = useRef(new AbortController())
  useEffect(() => () => controller.current.abort(), [])
  const pair = [first, other]
  const run = useMutation({
    mutationFn: async () => {
      const result = await checkVoices(pair, text)
      if ('session_id' in result) return result
      return { ...result, ids: pair.map(() => crypto.randomUUID()) }
    },
    onSuccess: (data) => {
      if ('session_id' in data && !controller.current.signal.aborted)
        go('so-ab', { session: data.session_id })
    },
  })
  const plan = run.data && 'needs_creation' in run.data ? run.data : null
  const create = useMutation({
    mutationFn: () => createMissing(plan!, pair, text, plan!.ids, controller.current.signal, report),
    onSuccess: (session) => {
      void cache.invalidateQueries({ queryKey: ['history'] })
      if (!controller.current.signal.aborted) go('so-ab', { session: session.session_id })
    },
  })
  const current = voices.find((v) => v.voice_id === first)
  const error = run.error || create.error
  if (library.isPending) return <PageState message="Đang tải giọng…" />
  if (library.error) return <PageState message={library.error.message} retry={() => library.refetch()} />
  if (!text.trim() || !current)
    return (
      <section className="surface compare-empty">
        <PageState icon={Headphones} message="Hãy chọn giọng và nhập lời ở trang Tạo giọng.">
          <a className="btn-primary" href="#/tao-giong" aria-label="Về Tạo giọng">
            <AudioLines aria-hidden />
            Tạo giọng
          </a>
        </PageState>
      </section>
    )
  return (
    <section className="surface padded grid gap-3">
      <h3 className="item-title">Lời đọc</h3>
      <p className="max-h-40 overflow-auto whitespace-pre-wrap wrap-anywhere max-w-[75ch]">
        {displayScript(text)}
      </p>
      <div className="form-grid compact">
        <div className="min-w-0">
          <small className="font-medium">Giọng đã chọn</small>
          <strong className="block py-2 wrap-anywhere">{current.display_name}</strong>
        </div>
        <label className="min-w-0 meta font-medium grid content-start gap-1">
          So với
          <FieldSelect
            title={
              other === first
                ? 'Bản khác của cùng giọng'
                : voices.find((v) => v.voice_id === other)?.display_name
            }
            value={other}
            disabled={run.isPending || create.isPending}
            onChange={(e) => {
              setMissing(false)
              setOther(e.target.value)
              run.reset()
              create.reset()
              report('')
            }}
          >
            <option value="">Chọn giọng…</option>
            <option value={first}>Bản khác của cùng giọng</option>
            {voices
              .filter((v) => v !== current)
              .map((v) => (
                <option key={v.voice_id} value={v.voice_id} title={v.display_name}>
                  {displayVoice(v.display_name)}
                </option>
              ))}
          </FieldSelect>
        </label>
      </div>
      {plan ? (
        <>
          <div role="status">
            {plan.history_ids.map((id, i) => (
              <p key={i} className="wrap-anywhere">
                {joinMeta(
                  voices.find((v) => v.voice_id === pair[i])?.display_name,
                  id ? 'Dùng bản có sẵn' : 'Cần tạo theo cấu hình mặc định',
                )}
              </p>
            ))}
            {create.isPending && <p>{progress || 'Đang gửi yêu cầu…'}</p>}
            {jobs.problem && <p className="warn">{jobs.problem}</p>}
          </div>
          <button
            className="btn-primary justify-self-end"
            disabled={create.isPending || !!jobs.problem}
            onClick={() => create.mutate()}
          >
            Xác nhận tạo {plan.history_ids.filter((id) => !id).length} bản
          </button>
        </>
      ) : (
        <button
          className="btn-primary justify-self-end"
          disabled={run.isPending}
          aria-disabled={!other}
          onClick={(e) => {
            if (!other) {
              setMissing(true)
              e.currentTarget.closest('section')?.querySelector('select')?.focus()
              return
            }
            run.mutate()
          }}
        >
          {run.isPending ? 'Đang kiểm tra…' : 'Tìm bản có sẵn'}
        </button>
      )}
      {missing && (
        <p className="meta" role="status">
          Hãy chọn giọng để so sánh.
        </p>
      )}
      {error && (
        <p className="warn" role="alert">
          {error.message}
        </p>
      )}
    </section>
  )
}

const level = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
function play(item: Item) {
  const { track, player, select } = usePlayback.getState()
  const startAt = track?.source === 'So A/B' ? (player?.getCurrentTime?.() ?? track.startAt) : 0
  select({ id: item.asset_id, source: 'So A/B', title: 'Bản ' + item.label, gainDb: item.gain_db, startAt })
}

function Audition({ session }: { session: Session }) {
  const { items, blind, choice, session_id, scope } = session
  const cache = useQueryClient()
  const track = usePlayback((s) => s.track)
  const playing = usePlayback((s) => s.playing)
  const [missing, setMissing] = useState(false)
  const [reason, setReason] = useState(choice?.reason ?? '')
  const [winner, setWinner] = useState<Label | undefined>(choice?.winner)
  const update = useMutation({
    mutationFn: (action: 'visibility' | 'choice') =>
      api<Session>(
        sessionPath(session_id) + '/' + action,
        action === 'visibility' ? { blind: !blind } : { winner, reason },
      ),
    onSuccess: (data) => cache.setQueryData(['compare', session_id], data),
  })
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        (e.target instanceof HTMLElement &&
          e.target.closest('textarea,input:not([type=range]),select,[contenteditable]'))
      )
        return
      const key = e.key.toUpperCase()
      const item =
        key === ' '
          ? (items.find((i) => i.asset_id === track?.id) ?? items[0])
          : items.find((i) => i.label === key)
      if (!item) return
      if (key === ' ' && e.target instanceof HTMLButtonElement && !e.target.dataset.listen) return
      e.preventDefault()
      play(item)
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [items, track])
  const saved = choice && choice.winner === winner && (choice.reason ?? '') === reason
  return (
    <>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-3">
        <p className="meta">
          Đã cân độ lớn <span className="hidden sm:inline">· Giữ tốc độ gốc</span>
        </p>
        <button className="btn" disabled={update.isPending} onClick={() => update.mutate('visibility')}>
          {blind ? <Eye /> : <EyeOff />}
          {blind ? 'Hiện tên giọng' : 'Ẩn tên giọng'}
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {items.map((item) => {
          const active = track?.id === item.asset_id && playing
          const selected = winner === item.label
          return (
            <article
              key={item.label}
              aria-label={'Bản ' + item.label}
              className="surface padded grid gap-3"
              data-selected={selected}
            >
              <div className="flex gap-3 items-center">
                <button
                  className="icon-btn"
                  title={(active ? 'Tạm dừng bản ' : 'Phát bản ') + item.label}
                  data-active={active}
                  data-listen="true"
                  aria-keyshortcuts={item.label}
                  aria-label={(active ? 'Tạm dừng bản ' : 'Phát bản ') + item.label}
                  onClick={() => play(item)}
                >
                  {active ? <Pause aria-hidden /> : <Play aria-hidden />}
                </button>
                <div className="min-w-0">
                  <h3 className="item-title">Bản {item.label}</h3>
                  {!blind && <p className="wrap-anywhere">{item.voice_name}</p>}
                </div>
              </div>
              <small>
                {time(item.duration_sec)} · {level.format(item.lufs)} LUFS · {level.format(item.gain_db)} dB
              </small>
              <button
                className="btn self-end"
                aria-pressed={selected}
                disabled={update.isPending}
                onClick={() => {
                  setMissing(false)
                  setWinner(item.label)
                }}
              >
                Chọn bản {item.label}
              </button>
            </article>
          )
        })}
      </div>
      <small className="mt-3">
        Nhấn A hoặc B để đổi bản tại vị trí đang nghe. Phím cách để phát hoặc tạm dừng.
      </small>
      <section className="surface padded mt-6">
        <label className="meta font-medium">
          Lý do chọn (không bắt buộc)
          <textarea
            name="reason"
            rows={2}
            maxLength={2000}
            className="field"
            value={reason}
            disabled={update.isPending}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-3 items-center justify-end">
          <button
            className="btn-primary"
            aria-disabled={!winner}
            disabled={update.isPending || !!saved}
            onClick={(e) => {
              if (!winner) {
                setMissing(true)
                e.currentTarget
                  .closest('main')
                  ?.querySelector<HTMLButtonElement>('article button[aria-pressed]')
                  ?.focus()
                return
              }
              update.mutate('choice')
            }}
          >
            {scope ? 'Lưu và ghim cho câu này' : 'Lưu lựa chọn'}
          </button>
          {missing && (
            <p className="meta" role="status">
              Hãy chọn bản A hoặc B.
            </p>
          )}
          {saved && (
            <p role="status">
              Đã lưu bản {winner}
              {scope && ' và ghim cho câu này'}.
            </p>
          )}
          {update.error && (
            <p className="warn" role="alert">
              {update.error.message}
            </p>
          )}
        </div>
      </section>
    </>
  )
}

export default function ComparePage() {
  const { params } = useRoute()
  const id = params.get('session')
  const first = params.get('voice') ?? ''
  const session = useQuery({
    queryKey: ['compare', id],
    enabled: !!id,
    queryFn: () => api<Session>(sessionPath(id!)),
    gcTime: 0,
  })
  useEffect(() => {
    usePlayback.getState().select(null)
    return () => {
      if (usePlayback.getState().track?.source === 'So A/B') usePlayback.getState().select(null)
    }
  }, [id])
  return (
    <main aria-label="So A/B" className="page page-compare wrap-anywhere">
      <div className="max-w-[1200px]">
        <div className="flex items-center gap-3 mb-6">
          {(id || first) && (
            <button
              className="icon-btn"
              title="Về Tạo giọng"
              aria-label="Về Tạo giọng"
              onClick={() => go('tao-giong')}
            >
              <ArrowLeft aria-hidden />
            </button>
          )}
          <h2>So A/B</h2>
        </div>
        {!id ? (
          <Prepare key={first} first={first} />
        ) : session.data ? (
          <Audition key={id} session={session.data} />
        ) : session.error ? (
          <PageState message={session.error.message} retry={() => session.refetch()} />
        ) : (
          <PageState message="Đang mở phiên so…" />
        )}
      </div>
    </main>
  )
}
