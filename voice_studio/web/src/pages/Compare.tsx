import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Pause, Play } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { go, useApp, useRoute } from '../app'
import { api, rankVoices, time, type Voice } from '../api'
import { checkVoices, createMissing, sessionPath, type Item, type Label, type Session } from '../api/compare'
import { usePlayback } from '../Player'

function Prepare({ first }: { first: string }) {
  const { jobs } = useApp()
  const cache = useQueryClient()
  const library = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
  })
  const voices = rankVoices(library.data?.voices ?? []).filter((v) => v.status !== 'retired')
  const text = sessionStorage.getItem('viv.draft') ?? ''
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
  if (library.isPending) return <p role="status">Đang tải giọng…</p>
  if (!text.trim() || !current)
    return <p role="alert">{library.error?.message || 'Hãy chọn giọng và nhập lời ở trang Tạo giọng.'}</p>
  return (
    <div className="grid gap-5">
      <p className="max-h-40 overflow-auto whitespace-pre-wrap wrap-anywhere text-base">{text}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <small>Giọng đã chọn</small>
          <strong className="block py-2 wrap-anywhere">{current.display_name}</strong>
        </div>
        <label className="min-w-0">
          So với
          <select
            className="block mt-1 w-full"
            value={other}
            disabled={run.isPending || create.isPending}
            onChange={(e) => {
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
                <option key={v.voice_id} value={v.voice_id}>
                  {v.display_name}
                </option>
              ))}
          </select>
        </label>
      </div>
      {plan ? (
        <>
          <div role="status">
            {plan.history_ids.map((id, i) => (
              <p key={i} className="wrap-anywhere">
                {voices.find((v) => v.voice_id === pair[i])?.display_name} ·{' '}
                {id ? 'Dùng bản có sẵn' : 'Cần tạo theo cấu hình mặc định'}
              </p>
            ))}
            {create.isPending && <p>{progress || 'Đang gửi yêu cầu…'}</p>}
            {jobs.problem && <p className="warn">{jobs.problem}</p>}
          </div>
          <button
            className="primary justify-self-start"
            disabled={create.isPending || !!jobs.problem}
            onClick={() => create.mutate()}
          >
            Xác nhận tạo {plan.history_ids.filter((id) => !id).length} bản
          </button>
        </>
      ) : (
        <button
          className="primary justify-self-start"
          disabled={!other || run.isPending}
          onClick={() => run.mutate()}
        >
          {run.isPending ? 'Đang kiểm tra…' : 'Tìm bản có sẵn'}
        </button>
      )}
      {error && (
        <p className="warn" role="alert">
          {error.message}
        </p>
      )}
    </div>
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
      <div className="flex gap-3 items-center justify-between mb-4">
        <p>Đã cân độ lớn <span className="hidden sm:inline">· Giữ tốc độ gốc</span></p>
        <button className="tool" disabled={update.isPending} onClick={() => update.mutate('visibility')}>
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
              className={
                'grid gap-2 sm:gap-4 rounded-xl border p-3 sm:p-6 ' +
                (selected ? 'bg-(--selected) border-(--accent)' : 'bg-(--card) border-(--border)')
              }
            >
              <div className="flex gap-3 items-center">
                <button
                  className="primary round"
                  data-listen="true"
                  aria-keyshortcuts={item.label}
                  aria-label={(active ? 'Tạm dừng bản ' : 'Phát bản ') + item.label}
                  onClick={() => play(item)}
                >
                  {active ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                </button>
                <div className="min-w-0">
                  <h2>Bản {item.label}</h2>
                  {!blind && <p className="wrap-anywhere">{item.voice_name}</p>}
                </div>
              </div>
              <small>
                {time(item.duration_sec)} · {level.format(item.lufs)} LUFS · {level.format(item.gain_db)} dB
              </small>
              <button
                className="tool self-end"
                aria-pressed={selected}
                disabled={update.isPending}
                onClick={() => setWinner(item.label)}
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
      <div className="mt-4 sm:mt-8">
        <label>
          Lý do chọn (không bắt buộc)
          <textarea
            name="reason"
            rows={2}
            maxLength={2000}
            className="border border-(--border) bg-(--card) px-3!"
            value={reason}
            disabled={update.isPending}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-3 items-center">
          <button
            className="primary"
            disabled={!winner || update.isPending || !!saved}
            onClick={() => update.mutate('choice')}
          >
            {scope ? 'Lưu và ghim cho câu này' : 'Lưu lựa chọn'}
          </button>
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
      </div>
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
    <main aria-label="So A/B" className="flex-1 min-w-0 min-h-0 overflow-y-auto">
      <div className="max-w-3xl mx-auto pb-8 px-1">
        <div className="flex items-center gap-3 py-3 sm:py-6">
          <button aria-label="Về Tạo giọng" onClick={() => go('tao-giong')}>
            <ArrowLeft />
          </button>
          <h1>So A/B</h1>
        </div>
        {!id ? (
          <Prepare key={first} first={first} />
        ) : session.data ? (
          <Audition key={id} session={session.data} />
        ) : session.error ? (
          <p className="warn" role="alert">
            {session.error.message}
          </p>
        ) : (
          <p role="status">Đang mở phiên so…</p>
        )}
      </div>
    </main>
  )
}
