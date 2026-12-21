import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Check, ExternalLink, Plus, Search, Settings2 } from 'lucide-react'
import {
  api,
  ApiError,
  cardNames,
  initials,
  matches,
  normalize,
  rankVoices,
  states,
  type Voice,
} from '../api'
import {
  getVoice,
  trackEnrollment,
  updateVoice,
  uploadSample,
  type Detail,
  type EnrollJob,
} from '../api/voices'
import { useApp, go, useRoute } from '../app'
import { Listen } from '../Player'

const statuses = { draft: 'Bản nháp', tested: 'Đã thử', approved: 'Đã duyệt', retired: 'Ngừng dùng' }
const usage = {
  internal: 'Chỉ thử nội bộ',
  unknown: 'Chưa rõ quyền thương mại',
  commercial: 'Cho phép thương mại',
}
const verdicts: Record<string, string> = { dat: 'Đạt', 'can-sua': 'Cần sửa', loai: 'Loại' }
const seconds = (value: number) => value.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' giây'
const group = 'mt-6 border-t border-(--border) pt-4'
const heading = 'text-base font-semibold mb-2'
const editClass = 'grid gap-1 min-w-0'
const panel = 'min-w-0 overflow-y-auto overscroll-contain py-5 px-1 [overflow-wrap:anywhere]'
const enrollKey = 'viv.enroll'
function openVoice(voice: string) {
  go('kho-giong', { voice })
}

function Settings({ detail: d }: { detail: Detail }) {
  const cache = useQueryClient()
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState(d.status)
  const current = d.rights.internal_only ? 'internal' : d.rights.commercial_ok ? 'commercial' : 'unknown'
  const [rights, setRights] = useState<keyof typeof usage>(current)
  const save = useMutation({
    mutationFn: () =>
      updateVoice(
        d.voice_id,
        status === d.status ? undefined : status,
        rights === current
          ? undefined
          : {
              commercial_ok: rights === 'commercial',
              internal_only: rights === 'internal',
            },
      ),
    onSuccess: (saved) => {
      cache.setQueryData(['voice', d.voice_id], { ...d, ...saved })
      cache.invalidateQueries({ queryKey: ['voices'] })
      dialog.current?.close()
    },
  })
  return (
    <>
      <button
        className="tool"
        onClick={() => {
          setStatus(d.status)
          setRights(current)
          save.reset()
          dialog.current?.showModal()
        }}
      >
        <Settings2 aria-hidden /> Trạng thái và quyền
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="edit-title"
        onCancel={(e) => {
          if (save.isPending) e.preventDefault()
        }}
        className="m-auto w-[min(92vw,28rem)] rounded-2xl p-6 bg-(--card) text-(--foreground) backdrop:bg-black/60 overscroll-contain"
      >
        <h2 id="edit-title" className="whitespace-normal">
          Cập nhật thẻ giọng
        </h2>
        <p className="accent mb-4">{d.voice_id}</p>
        <div className="grid gap-4">
          <label className={editClass}>
            Trạng thái
            <select
              disabled={save.isPending}
              value={status}
              onChange={(e) => setStatus(e.target.value as Voice['status'])}
            >
              {Object.entries(statuses).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className={editClass}>
            Quyền sử dụng
            <select
              disabled={save.isPending}
              value={rights}
              onChange={(e) => setRights(e.target.value as keyof typeof usage)}
            >
              {Object.entries(usage).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <div aria-live="polite">
            <p>
              {status === 'retired'
                ? 'Giọng sẽ ẩn khỏi danh sách mặc định. Các dự án và mẫu đã lưu vẫn còn.'
                : 'Giọng sẽ hiện trong kho với trạng thái “' + statuses[status] + '”.'}
            </p>
            <p className="mt-2">
              Thay đổi áp dụng cho toàn bộ kho. Việc này không thay thế xác nhận đồng ý đăng kênh của chủ
              giọng.
            </p>
          </div>
          {save.error && (
            <p role="alert" className="warn">
              {save.error.message}
            </p>
          )}
          <div className="flex justify-end gap-3 flex-wrap">
            <button disabled={save.isPending} onClick={() => dialog.current?.close()}>
              Hủy
            </button>
            <button
              className="primary"
              disabled={save.isPending || (status === d.status && rights === current)}
              onClick={() => save.mutate()}
            >
              {save.isPending ? 'Đang lưu…' : 'Xác nhận lưu'}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}

function Inspector({ voice: v }: { voice: Voice }) {
  const detail = useQuery({
    queryKey: ['voice', v.voice_id],
    queryFn: () => getVoice(v.voice_id),
    refetchOnWindowFocus: true,
  })
  const d = detail.data
  if (detail.error)
    return (
      <p role="alert">
        {detail.error.message} <button onClick={() => detail.refetch()}>Thử lại</button>
      </p>
    )
  if (!d) return <p role="status">Đang tải hồ sơ…</p>
  const tuning = d.tuning
  return (
    <>
      <div className="flex flex-wrap gap-3 items-start justify-between">
        <div className="flex-1 min-w-[min(100%,14rem)]">
          <h2 className="whitespace-normal">{v.display_name}</h2>
          <small>
            {d.voice_id} · {v.accent || 'Chưa rõ vùng'}
          </small>
        </div>
        <Settings detail={d} />
      </div>
      <p className="mt-3">
        <strong className="accent">{statuses[d.status]}</strong> ·{' '}
        {d.rights.internal_only ? usage.internal : d.rights.commercial_ok ? usage.commercial : usage.unknown}
      </p>
      <small>
        {d.rights.license && d.rights.license !== 'unknown' && d.rights.license + ' · '}
        {d.rights.rights_confirmed ? 'Đã xác nhận quyền đăng kênh' : 'Chưa xác nhận quyền đăng kênh'}
      </small>
      {d.rights.license_warning && <small className="warn mt-1">{d.rights.license_warning}</small>}
      <section className={group}>
        <h3 className={heading}>Mẫu nghe</h3>
        {d.samples.map((s, i) => {
          const label =
            s.kind === 'style'
              ? 'Sắc thái · ' + s.label
              : s.kind === 'prompt'
                ? 'Mẫu gốc'
                : s.kind === 'held_out'
                  ? 'Mẫu đối chứng ' + s.label.split(' ').at(-1)
                  : s.label
          return (
            <div key={i} className="flex items-center gap-3 py-2">
              <Listen
                track={{ id: s.asset_id, title: v.display_name + ' · ' + label, source: 'Mẫu gốc' }}
                label={label}
              />
              <div className="flex-1">
                {label}
                {s.shared_from && <small className="accent">Dùng chung với {s.shared_from}</small>}
              </div>
              {s.duration_sec != null && <small>{seconds(s.duration_sec)}</small>}
            </div>
          )
        })}
        {!d.samples.length && <small>Chưa có tệp mẫu để nghe.</small>}
        {d.prompt_text && <p className="mt-2 text-(--muted) max-w-[70ch]">“{d.prompt_text}”</p>}
      </section>
      <section className={group}>
        <h3 className={heading}>Quyết định nghe</h3>
        {d.verdicts.length ? (
          d.verdicts
            .slice()
            .reverse()
            .map((x, i) => (
              <p key={i} className="my-2">
                <strong>{verdicts[x.verdict] ?? 'Đã đánh giá'}</strong>
                {x.picked && ' · Mẫu ' + x.picked}
                {x.date && ' · ' + new Date(x.date).toLocaleDateString('vi-VN')}
                {x.note && <small>{x.note}</small>}
              </p>
            ))
        ) : (
          <small>Chưa có quyết định nghe.</small>
        )}
        <a href="/bank" target="_blank" rel="noopener noreferrer" className="accent">
          Mở kho cũ để đánh giá <ExternalLink aria-hidden />
        </a>
      </section>
      <section className={group}>
        <h3 className={heading}>Từ hay sai</h3>
        {d.known_issues.map((issue, i) => (
          <p key={i}>{issue}</p>
        ))}
        {d.mistakes.length ? (
          <>
            <small>Máy chép lời đánh dấu các khác biệt này. Cần nghe lại để xác minh.</small>
            {d.mistakes.map((m, i) => (
              <p key={i} className="mt-1">
                <strong>{m.expected || 'Thừa từ'}</strong> ·{' '}
                {m.heard ? 'nghe thành “' + m.heard + '”' : 'thiếu từ'} · {m.count} lần
              </p>
            ))}
          </>
        ) : (
          <small>Chưa ghi nhận lỗi nghiêm trọng trong lịch sử.</small>
        )}
      </section>
      <section className={group}>
        <h3 className={heading}>Dự án đang dùng</h3>
        {d.projects.length ? (
          d.projects.map((slug) => <p key={slug}>{slug}</p>)
        ) : (
          <small>Chưa thấy dự án dùng giọng này.</small>
        )}
      </section>
      <section className={group}>
        <h3 className={heading}>Cấu hình thẻ</h3>
        <p>
          {tuning.engine === 'vieneu' ? 'VieNeu' : 'VoxCPM2'} · {tuning.steps} bước · {tuning.candidates} bản
          mỗi câu
          {tuning.pause_scale_studio != null &&
            ' · Khoảng nghỉ ×' + tuning.pause_scale_studio.toLocaleString('vi-VN')}
        </p>
        <small className="mt-3">
          Để sao lưu thẻ và các quyết định nghe, sao chép tệp card.json trong thư mục hồ sơ của giọng.
        </small>
      </section>
    </>
  )
}

function Enroll({ onChange }: { onChange: (id: string) => void }) {
  const cache = useQueryClient()
  const { jobs } = useApp()
  const [jobId, setJob] = useState(() => sessionStorage.getItem(enrollKey) ?? '')
  const [file, setFile] = useState('')
  const [name, setName] = useState('')
  const [code, setCode] = useState<string>()
  const [text, setText] = useState('')
  const upload = useMutation({ mutationFn: uploadSample })
  const data = upload.data
  const long = !!data && data.duration_sec > 15.5
  const voiceId =
    code ??
    normalize(name)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80)
  const submit = useMutation({
    mutationFn: async () => {
      const id = crypto.randomUUID()
      sessionStorage.setItem(enrollKey, 'pending:' + id)
      return api<EnrollJob>('jobs', {
        kind: 'enroll',
        client_request_id: id,
        voice_id: voiceId,
        display_name: name.trim(),
        upload_id: data?.upload_id,
        transcript: long ? undefined : text.trim() || undefined,
      })
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status >= 400 && error.status < 500)
        sessionStorage.removeItem(enrollKey)
      else setJob(sessionStorage.getItem(enrollKey) ?? '')
    },
    onSuccess: (j) => {
      sessionStorage.setItem(enrollKey, j.job_id)
      setJob(j.job_id)
      onChange(j.job_id)
      cache.invalidateQueries({ queryKey: ['queue'] })
    },
  })
  const poll = useQuery({
    queryKey: ['enroll', jobId],
    enabled: !!jobId,
    queryFn: () => trackEnrollment(jobId),
    refetchInterval: (q) =>
      !q.state.error && ['queued', 'running'].includes(q.state.data?.state ?? '') ? 750 : false,
  })
  const job = poll.data
  const busy = job && ['queued', 'running'].includes(job.state)
  useEffect(() => {
    if (!job) return
    if (busy) {
      if (jobId !== job.job_id) {
        sessionStorage.setItem(enrollKey, job.job_id)
        setJob(job.job_id)
        onChange(job.job_id)
      }
      return
    }
    sessionStorage.removeItem(enrollKey)
    onChange('')
    if (job.state === 'done') cache.invalidateQueries({ queryKey: ['voices'] })
  }, [job, jobId, busy, onChange, cache])
  const steps = ['Tách âm thanh', 'Lọc giọng', 'Kiểm tra người nói', 'Xử lý lời mẫu', 'Lưu hồ sơ']
  return (
    <div className="max-w-xl">
      <h2 className="whitespace-normal">Thêm giọng mới vào kho</h2>
      <p className="mt-2 text-(--muted)">
        Mẫu tải lên sẽ tạo một hồ sơ mới khi bạn bấm lưu. Giọng đang chọn ở Tạo giọng vẫn giữ nguyên.
      </p>
      {jobId ? (
        <div className={group} aria-live="polite">
          {poll.error ? (
            <p role="alert">
              {poll.error.message} <button onClick={() => poll.refetch()}>Thử lại</button>
              <button
                onClick={() => {
                  sessionStorage.removeItem(enrollKey)
                  onChange('')
                  setJob('')
                }}
              >
                Dừng theo dõi
              </button>
            </p>
          ) : !job ? (
            'Đang tải tiến độ…'
          ) : (
            <>
              <strong>{job.request.display_name}</strong>
              {busy ? (
                <>
                  <p className="my-2">
                    {job.state === 'queued' ? states.queued : (steps[job.progress.done] ?? states.running)}
                    {job.progress.total && ' · ' + job.progress.done + '/' + job.progress.total + ' bước'}
                  </p>
                  <progress
                    className="w-full"
                    max={job.progress.total ?? 1}
                    value={job.progress.total ? job.progress.done : undefined}
                    aria-label="Tiến độ lưu giọng"
                  />
                  <button
                    className="tool mt-4"
                    disabled={jobs.cancel.isPending}
                    onClick={() => jobs.cancel.mutate(job.job_id, { onSuccess: () => poll.refetch() })}
                  >
                    Hủy lưu giọng
                  </button>
                  {jobs.cancel.error && <p role="alert">{jobs.cancel.error.message}</p>}
                </>
              ) : job.state === 'done' && job.result?.voice_id ? (
                <>
                  <p role="status" className="my-3">
                    Đã thêm giọng vào kho.
                  </p>
                  {job.result.manual_transcript_ignored && (
                    <p className="warn">Mẫu đã được cắt và chép lời tự động. Hãy kiểm tra lại lời.</p>
                  )}
                  <button className="primary" onClick={() => openVoice(job.result!.voice_id)}>
                    Xem hồ sơ
                  </button>
                </>
              ) : (
                <>
                  <p className="my-3">
                    {job.error || (job.state === 'cancelled' ? 'Đã hủy lưu giọng.' : 'Chưa lưu được giọng.')}
                  </p>
                  <button className="tool" onClick={() => setJob('')}>
                    Quay lại biểu mẫu
                  </button>
                </>
              )}
            </>
          )}
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (data && !submit.isPending && !jobs.problem) submit.mutate()
          }}
        >
          <fieldset className="grid gap-4 mt-6 min-w-0" disabled={submit.isPending}>
            <label className={editClass + ' cursor-pointer'}>
              Tệp giọng mẫu
              <input
                className="peer sr-only"
                name="file"
                type="file"
                accept=".wav,.mp3,.m4a,.flac"
                disabled={upload.isPending}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  upload.reset()
                  submit.reset()
                  setText('')
                  setFile(f?.name ?? '')
                  if (f) upload.mutate(f)
                }}
              />
              <span className="tool inline-flex items-center justify-center justify-self-start peer-focus-visible:outline-2 peer-focus-visible:outline-(--accent) hover:bg-(--hover)">
                {file ? 'Đổi tệp' : 'Chọn tệp'}
              </span>
              <small>WAV, MP3, M4A hoặc FLAC · tối đa 100 MiB</small>
            </label>
            {upload.isPending && <p role="status">Đang kiểm tra mẫu…</p>}
            {upload.error && (
              <p role="alert" className="warn">
                {upload.error.message}
              </p>
            )}
            {data && (
              <p role="status" className="accent">
                Nguồn · {file} · {seconds(data.duration_sec)}
              </p>
            )}
            <label className={editClass}>
              Tên hiển thị
              <input
                className="tool"
                autoComplete="off"
                name="display_name"
                placeholder="Ví dụ, Mai Anh…"
                required
                maxLength={160}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className={editClass}>
              Mã giọng
              <input
                className="tool"
                autoComplete="off"
                spellCheck={false}
                name="voice_id"
                required
                maxLength={80}
                value={voiceId}
                onChange={(e) => setCode(e.target.value)}
              />
              <small>Dùng chữ thường không dấu, số, dấu gạch ngang hoặc gạch dưới.</small>
            </label>
            {long ? (
              <p>Mẫu dài hơn 15,5 giây. ViVoice sẽ cắt đoạn và tự chép lời.</p>
            ) : (
              <label className={editClass}>
                Lời mẫu (tùy chọn)
                <textarea
                  name="transcript"
                  className="tool py-2"
                  rows={4}
                  maxLength={10000}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Nhập đúng lời trong mẫu hoặc để trống để tự chép…"
                />
              </label>
            )}
            {submit.error && (
              <p role="alert" className="warn">
                {submit.error.message}
              </p>
            )}
            {jobs.problem && (
              <p role="alert">
                {jobs.problem}{' '}
                <button type="button" onClick={() => jobs.retry()}>
                  Thử lại
                </button>
              </p>
            )}
            <button className="primary justify-self-start" disabled={!data || !!jobs.problem}>
              {submit.isPending ? 'Đang gửi…' : 'Lưu giọng mới'}
            </button>
          </fieldset>
        </form>
      )}
    </div>
  )
}

export default function VoiceBank() {
  const { params } = useRoute()
  const [q, search] = useState('')
  const [filter, setFilter] = useState('active')
  const [enrolling, setEnrolling] = useState(() => sessionStorage.getItem(enrollKey) ?? '')
  const library = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
    refetchOnWindowFocus: true,
  })
  const voices = rankVoices(library.data?.voices ?? [])
  const names = cardNames(voices)
  const list = voices.filter(
    (v) =>
      matches(v, q) &&
      (filter === 'active' ? v.status !== 'retired' || q.trim() : filter === 'all' || filter === v.status),
  )
  const adding = params.has('add')
  const selected = params.has('voice') ? voices.find((v) => v.voice_id === params.get('voice')) : list[0]
  const show = adding || params.has('voice')
  const activeRow = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    activeRow.current?.scrollIntoView({ block: 'nearest' })
  }, [selected?.voice_id, q, filter, adding, library.data])
  return (
    <main
      aria-label="Kho giọng"
      className="grid flex-1 min-h-0 min-w-0 gap-6 md:grid-cols-[minmax(18rem,32%)_minmax(0,1fr)]"
    >
      <section className={(show ? 'hidden md:flex' : 'flex') + ' flex-col min-h-0 min-w-0 py-5 gap-3'}>
        <div className="flex flex-wrap items-center gap-2">
          <h1>
            Kho giọng <span>{list.length}</span>
          </h1>
          <button className="primary" onClick={() => go('kho-giong', { add: '1' })}>
            <Plus aria-hidden />
            {enrolling ? 'Tiến độ lưu' : 'Thêm giọng'}
          </button>
        </div>
        <label className="search flex gap-2 items-center max-w-none! shrink-0">
          <Search aria-hidden />
          <input
            type="search"
            name="voice"
            autoComplete="off"
            aria-label="Tìm giọng"
            placeholder="Tìm tên, mã hoặc biệt danh…"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          className="shrink-0"
          aria-label="Lọc trạng thái"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="active">Đang sử dụng</option>
          <option value="all">Tất cả trạng thái</option>
          {Object.entries(statuses).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <div className="overflow-y-auto min-h-0 p-1 -mx-1">
          {library.isPending ? (
            <p role="status">Đang tải kho…</p>
          ) : library.error ? (
            <p role="alert">
              {library.error.message} <button onClick={() => library.refetch()}>Thử lại</button>
            </p>
          ) : (
            !list.length && (
              <p role="status">
                Không tìm thấy giọng.{' '}
                <button
                  onClick={() => {
                    search('')
                    setFilter('all')
                  }}
                >
                  Bỏ lọc
                </button>
              </p>
            )
          )}
          {list.map((v) => {
            const id = v.voice_id
            const name = names.get(id) ?? id
            const active = !adding && selected?.voice_id === id
            return (
              <button
                key={id}
                ref={active ? activeRow : null}
                className="flex w-full justify-start! gap-3! p-3 text-left aria-pressed:bg-(--selected) [overflow-wrap:anywhere]"
                aria-pressed={active}
                onClick={() => openVoice(id)}
              >
                <span
                  className={'avatar tint' + (Array.from(id).reduce((n, c) => n + c.charCodeAt(0), 0) % 6)}
                  aria-hidden
                >
                  {initials(name)}
                </span>
                <span className="min-w-0 flex-1">
                  <strong className={active ? 'accent' : 'text-(--foreground)'}>{name}</strong>
                  <small className="font-normal">
                    {v.accent || 'Chưa rõ vùng'} · {statuses[v.status]}
                  </small>
                </span>
                {active && <Check aria-hidden />}
              </button>
            )
          })}
        </div>
      </section>
      <section
        className={panel + (show ? '' : ' hidden md:block') + ' md:border-l md:border-(--border) md:pl-6'}
        key={adding ? 'add' : selected?.voice_id}
      >
        <button className="md:hidden! mb-3" onClick={() => go('kho-giong')}>
          <ArrowLeft aria-hidden /> Kho giọng
        </button>
        {adding ? (
          <Enroll onChange={setEnrolling} />
        ) : selected ? (
          <Inspector voice={selected} />
        ) : library.isPending ? (
          'Đang tải hồ sơ…'
        ) : (
          <p>Chưa chọn được giọng. Hãy kiểm tra danh sách.</p>
        )}
      </section>
    </main>
  )
}
