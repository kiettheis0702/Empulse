import './Tools.css'
import { FieldSelect } from '../FieldSelect'
import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AudioLines, CircleAlert, Download, Files, FolderOpen, Package, ScanLine } from 'lucide-react'
import { api, states } from '../api'
import { type Pool, type ToolJob, type ToolResult, number, startTool } from '../api/tools'
import { useApp, useRoute } from '../app'

const phases: Record<string, string> = {
  sources: 'Đọc nguồn',
  segments: 'Tách đoạn',
  speaker: 'Lọc người nói',
  transcribing: 'Chép lời',
  pool: 'Đọc kho',
  conditioning: 'Cắt và cân âm',
  replay: 'Bổ sung tiếng Anh',
  assembling: 'Đóng gói',
  checking: 'Đo độ giống',
  reference: 'Đọc mẫu thật',
  report: 'Tạo báo cáo',
}
const running = (j?: ToolJob) => j?.state === 'queued' || j?.state === 'running'
const roles = { clone: 'Bản sao', real: 'Bản thật', other: 'Giọng khác' }

function Result({ result: r }: { result: ToolResult }) {
  if ('asset_id' in r)
    return (
      <>
        <div className="flex gap-3 flex-wrap item-title">
          <strong>Giữ {number(r.kept_minutes)} phút</strong>
          <span>Bỏ {number(r.discarded_minutes)} phút</span>
        </div>
        <small className="mt-2">
          {r.target_clips} đoạn giọng chính và {r.english_replay_clips} đoạn tiếng Anh bổ sung. Tổng cộng{' '}
          {number(r.total_minutes)} phút.
        </small>
        <small>Chỉ tính các đoạn đã xét, kể cả phần bị cắt ở hai đầu.</small>
        {r.reasons.map((x) => (
          <p className="flex justify-between gap-2 py-2 border-b border-(--border)" key={x.reason}>
            {x.reason}
            <span>{number(x.seconds)}&nbsp;giây</span>
          </p>
        ))}
        <a className="btn mt-4" download href={'/v1/tools/assets/' + encodeURIComponent(r.asset_id)}>
          <Download aria-hidden />
          Tải ZIP
        </a>
      </>
    )
  return (
    <>
      <p className="notice mb-3">{r.method}</p>
      {r.rows.map((row, i) => (
        <div key={i} className="py-3 border-b border-(--border)">
          <p className="flex gap-2 justify-between">
            <strong>
              {roles[row.role]}{' '}
              {row.role !== 'clone' && r.rows.slice(0, i + 1).filter((x) => x.role === row.role).length}
            </strong>
            <span>Cả đoạn {number(row.full_clip)}</span>
          </p>
          <small>
            {row.window_mean === null
              ? 'Không đủ âm thanh để đo theo cửa sổ.'
              : 'Trung bình ' + row.n_windows + ' cửa sổ · ' + number(row.window_mean)}
            {row.f0_median_hz != null && ' · ' + number(row.f0_median_hz) + ' Hz'}
          </small>
        </div>
      ))}
      <p className="notice mt-4">Điểm ECAPA chỉ hỗ trợ so sánh. Hãy nghe lại trước khi chọn giọng.</p>
    </>
  )
}

function FileField({
  name,
  multiple,
  required,
  accept = '.wav',
}: {
  name: string
  multiple?: boolean
  required?: boolean
  accept?: string
}) {
  const [names, setNames] = useState<string[]>([])
  return (
    <span className="file-control">
      <span className="btn" aria-hidden>
        <FolderOpen aria-hidden />
        Chọn tệp
      </span>
      <span className="meta truncate" title={names.join(', ')} aria-hidden>
        {names.length > 1 ? names.length + ' tệp đã chọn' : names[0] || 'Chưa chọn tệp'}
      </span>
      <input
        className="absolute inset-0 w-full min-w-0 opacity-0 cursor-pointer"
        type="file"
        name={name}
        accept={accept}
        multiple={multiple}
        required={required}
        onChange={(e) => setNames(Array.from(e.currentTarget.files ?? [], (f) => f.name))}
      />
    </span>
  )
}

function DatasetFields() {
  const [mode, setMode] = useState('source')
  const pool = useQuery({
    queryKey: ['pool-speakers'],
    queryFn: () => api<Pool>('tools/pool-speakers'),
    enabled: mode === 'pool',
  })
  const [speaker, pick] = useState('')
  const selected = pool.data?.speakers.find((s) => s.speaker_id === speaker)
  const speakerLabel = (s: Pool['speakers'][number]) =>
    s.speaker_id + ' · ' + number(s.minutes) + ' phút · ' + s.clip_count + ' đoạn'
  return (
    <>
      <input type="hidden" name="kind" value={mode === 'pool' ? 'lora_pool' : 'lora_prep'} />

      <label>
        Tên người nói
        <input
          className="field"
          required
          name="speaker"
          maxLength={80}
          autoComplete="off"
          placeholder="Cô Mai…"
        />
      </label>
      <label>
        Số phút mục tiêu
        <input
          type="number"
          name="minutes"
          className="field"
          min={1}
          max={120}
          defaultValue={15}
          step={0.5}
          required
        />
      </label>
      <label>
        Nguồn dữ liệu
        <FieldSelect name="mode" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="source">Tệp trên máy</option>
          <option value="urls">Liên kết video</option>
          <option value="pool">Kho có sẵn</option>
        </FieldSelect>
      </label>
      {mode === 'pool' ? (
        <>
          <label>
            Người nói trong kho
            <FieldSelect
              name="pool"
              title={selected && speakerLabel(selected)}
              required
              value={speaker}
              onChange={(e) => pick(e.target.value)}
            >
              <option value="">
                {pool.isPending
                  ? 'Đang đọc kho…'
                  : pool.data?.speakers.length
                    ? 'Chọn người nói'
                    : 'Chưa có người nói'}
              </option>
              {pool.data?.speakers.map((s) => (
                <option key={s.speaker_id} value={s.speaker_id}>
                  {speakerLabel(s)}
                </option>
              ))}
            </FieldSelect>
          </label>
          {pool.isError && (
            <p className="warn" role="alert">
              {pool.error.message}{' '}
              <button type="button" className="btn" onClick={() => pool.refetch()}>
                Thử lại
              </button>
            </p>
          )}
          <small className="empty:hidden">{selected?.license_note}</small>
        </>
      ) : (
        <>
          {mode === 'source' ? (
            <label>
              Tệp ghi âm
              <FileField name="source" multiple required accept=".wav,.mp3,.flac,.m4a" />
              <small>WAV, MP3, M4A hoặc FLAC, tối đa 100 MiB mỗi tệp.</small>
            </label>
          ) : (
            <label>
              Liên kết công khai, mỗi dòng một video
              <textarea
                className="field"
                required
                spellCheck={false}
                name="urls"
                rows={3}
                placeholder="https://youtu.be/…"
              />
              <small>YouTube, TikTok, Instagram, Facebook, Vimeo hoặc Google Drive.</small>
            </label>
          )}
          <label>
            Tách nhạc nền
            <FieldSelect name="separate">
              <option value="auto">Tự động</option>
              <option value="always">Luôn tách</option>
              <option value="never">Giữ nguyên</option>
            </FieldSelect>
          </label>
          <small className="self-center lg:col-auto!">
            Cần ít nhất 45 giây lời sạch. Nếu có nhiều người nói, hệ thống chọn giọng chiếm nhiều thời
            gian nhất.
          </small>
        </>
      )}
      <small>Chỉ dùng nguồn được phép. Việc này tạo gói dữ liệu trên máy, chưa huấn luyện giọng.</small>
    </>
  )
}

function CloneFields() {
  return (
    <>
      <input type="hidden" name="kind" value="clone_check" />
      <p className="notice">
        So bản sao với giọng thật chưa dùng để tạo giọng. Dùng tệp WAV dài từ 4 giây, tối đa 100 MiB mỗi
        tệp.
      </p>
      <label>
        Bản sao cần kiểm
        <FileField name="clone" accept=".wav" required />
      </label>
      <label>
        Mẫu giọng thật giữ riêng
        <FileField name="heldout" accept=".wav" required multiple />
      </label>
      <label>
        Buổi thu khác của cùng người (tùy chọn)
        <FileField name="real" accept=".wav" multiple />
      </label>
      <label>
        Giọng người khác (tùy chọn)
        <FileField name="other" accept=".wav" multiple />
      </label>
    </>
  )
}

export default function Tools() {
  const clone = useRoute().params.get('tool') === 'clone'
  const { jobs } = useApp()
  const cache = useQueryClient()
  const key = 'viv.tools.job'
  const [id, setId] = useState(() => sessionStorage.getItem(key))
  const [message, notify] = useState('')
  const [incomplete, setIncomplete] = useState(true)
  const [hint, setHint] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    setIncomplete(true)
    setHint(false)
  }, [clone])
  const controller = useRef<AbortController>()
  const query = useQuery({
    queryKey: ['tool-job', id],
    enabled: !!id,
    queryFn: () => api<ToolJob>('jobs/' + encodeURIComponent(id!)),
    refetchInterval: (q) => (running(q.state.data) ? 1000 : false),
  })
  const job = query.data
  const send = useMutation({
    mutationFn: (data: FormData) => {
      controller.current = new AbortController()
      return startTool(data, controller.current.signal, notify)
    },
    onSuccess: (j) => {
      cache.setQueryData(['tool-job', j.job_id], j)
      setId(j.job_id)
      sessionStorage.setItem(key, j.job_id)
      cache.invalidateQueries({ queryKey: ['queue'] })
    },
    onSettled: () => notify(''),
  })
  const cancelling = jobs.cancel.variables === id && (jobs.cancel.isPending || jobs.cancel.isSuccess)
  const busy = send.isPending || running(job) || (!!id && query.isPending)
  return (
    <main className="page page-tools">
      <div className="max-w-[1200px] grid gap-6 wrap-anywhere">
        <div className="flex items-center flex-wrap gap-3 justify-between">
          <h2>Công cụ</h2>
          <div className="segments">
            <a href="#/cong-cu" aria-current={!clone ? 'page' : undefined}>
              <Files aria-hidden />
              Đóng gói LoRA
            </a>
            <a href="#/cong-cu?tool=clone" aria-current={clone ? 'page' : undefined}>
              <ScanLine aria-hidden />
              Kiểm giọng sao chép
            </a>
          </div>
        </div>
        <div className="grid gap-6 items-start lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <form
            className="surface"
            ref={form}
            onChange={(e) => {
              const target = e.currentTarget
              setHint(false)
              queueMicrotask(() => setIncomplete(target.matches(':invalid')))
            }}
            onInvalid={() => setHint(true)}
            onSubmit={(e) => {
              e.preventDefault()
              if (!busy) send.mutate(new FormData(e.currentTarget))
            }}
          >
            <fieldset disabled={busy}>
              <legend className="item-title mb-4">
                {clone ? 'Kiểm giọng sao chép' : 'Đóng gói LoRA'}
              </legend>
              {clone ? <CloneFields /> : <DatasetFields />}
            </fieldset>
            <button className="btn-primary mt-4 ml-auto" disabled={busy} aria-disabled={incomplete}>
              {clone ? <ScanLine aria-hidden /> : <Package aria-hidden />}
              {clone ? 'Kiểm tra giọng' : 'Tạo gói ZIP'}
            </button>
            {hint && (
              <p role="status" className="meta mt-2">
                Vui lòng kiểm tra các trường bắt buộc.
              </p>
            )}
            {send.isError && (
              <p role="alert" className="warn mt-3">
                {send.error.message}
              </p>
            )}
          </form>
          <section className="surface">
            <h3 className="item-title mb-4">Tiến độ và kết quả</h3>
            {message && (
              <p role="status">
                {message}{' '}
                {message.startsWith('Đang tải') && (
                  <button className="btn warn" onClick={() => controller.current?.abort()}>
                    Hủy tải
                  </button>
                )}
              </p>
            )}
            {!id &&
              !message &&
              (jobs.canRetry ? (
                <div role="alert" className="tool-state">
                  <CircleAlert aria-hidden />
                  <p className="warn">{jobs.problem}</p>
                  <button className="btn" onClick={() => jobs.retry()}>
                    Thử lại
                  </button>
                </div>
              ) : (
                <div className="tool-state">
                  <AudioLines aria-hidden />
                  <p className="meta">
                    {clone
                      ? 'Điểm so giọng sẽ hiện ở đây.'
                      : 'Sau khi lọc, bạn có thể xem thời lượng giữ lại, lý do loại từng nhóm và tải gói ZIP.'}
                  </p>
                  <button
                    className="btn"
                    onClick={() =>
                      form.current?.querySelector<HTMLInputElement>('input:not([type=hidden])')?.focus()
                    }
                  >
                    {clone ? 'Đến tệp bản sao' : 'Nhập tên người nói'}
                  </button>
                </div>
              ))}
            {id && query.isPending && (
              <p className="tool-state meta" role="status">
                <AudioLines aria-hidden />
                Đang tìm việc gần nhất…
              </p>
            )}
            {query.isError && (
              <p role="alert" className="warn">
                <CircleAlert aria-hidden className="text-(--faint) inline mr-2" />
                {query.error.message}{' '}
                <button className="btn" onClick={() => query.refetch()}>
                  Thử lại
                </button>
              </p>
            )}
            {job && !message && (
              <>
                <p className="mb-2 font-semibold wrap-anywhere">
                  {job.kind === 'clone_check'
                    ? 'Kiểm giọng sao chép'
                    : 'LoRA · ' + job.request.speaker_name}
                </p>
                <div role="status">
                  {running(job) ? (
                    <>
                      <p>
                        {job.state === 'queued'
                          ? 'Đang xếp hàng'
                          : (phases[job.stage ?? ''] ?? 'Đang xử lý')}{' '}
                        {job.progress.total != null &&
                          ' · ' + job.progress.done + '/' + job.progress.total}
                      </p>
                      <progress
                        aria-label="Tiến độ"
                        className="my-3 w-full"
                        max={job.progress.total || 1}
                        value={job.progress.total ? job.progress.done : undefined}
                      />
                      <button
                        className="btn warn"
                        disabled={cancelling || jobs.cancel.isPending}
                        onClick={() =>
                          jobs.cancel.mutate(job.job_id, { onSuccess: () => query.refetch() })
                        }
                      >
                        {cancelling ? 'Đang hủy…' : 'Hủy việc'}
                      </button>
                      {jobs.cancel.isError && jobs.cancel.variables === id && (
                        <p className="warn">{jobs.cancel.error.message}</p>
                      )}
                    </>
                  ) : job.state === 'done' ? (
                    job.result ? (
                      <Result result={job.result} />
                    ) : (
                      <p className="warn">Máy chủ chưa trả kết quả.</p>
                    )
                  ) : (
                    <p className="warn">{job.error || states[job.state]}</p>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
