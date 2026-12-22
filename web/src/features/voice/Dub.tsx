import { displayScript, displayVoice, joinMeta } from '../../shared/display'
import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  AudioLines,
  ChevronRight,
  Film,
  FileCheck,
  FileUp,
  History,
  TriangleAlert,
  Save,
} from 'lucide-react'
import { api, asset, time, type Voice, type HistoryPage } from '../../shared/api'
import { useApp } from '../../shell/app'
import { useRoute, go } from '../../shell/route'
import { describe } from '../../shared/jobs'
import { usePlayback } from '../../shared/Player'
import {
  actions,
  auditFiles,
  decisions,
  dubPath,
  saveChoice,
  type Source,
  type Choice,
  type Row,
  type Report,
} from './api/dub'
import { FieldSelect } from '../../shared/FieldSelect'
import { PageState } from '../../shell/PageState'
import './Dub.css'

const stamp = (s: number) => time(s) + ',' + String(Math.round(s * 1000) % 1000).padStart(3, '0')
const seconds = (s?: number | null) =>
  s == null ? '—' : s.toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + ' s'
const field = 'grid gap-1 min-w-0 meta font-medium'
const rowStyle = 'border-t border-(--border) py-4 grid gap-4 items-start [overflow-wrap:anywhere]'

export default function DubPage() {
  const history = useRoute().params.get('history')
  return (
    <main className="page page-dub wrap-anywhere" aria-label="Lồng tiếng">
      <div className="max-w-[1200px]">{history ? <Review key={history} id={history} /> : <Setup />}</div>
    </main>
  )
}

function Setup() {
  const { jobs } = useApp()
  const [table, setTable] = useState<File>()
  const [video, setVideo] = useState<File>()
  const [missing, setMissing] = useState('')
  const tableInput = useRef<HTMLInputElement>(null)
  const [voice, setVoice] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [forced, setForced] = useState<string[]>([])
  const library = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
  })
  const history = useQuery({
    queryKey: ['history', 'dub'],
    queryFn: () => api<HistoryPage>('history?kind=dub'),
  })
  const check = useMutation({
    mutationFn: (prior?: Source) => auditFiles(voice, table!, video, forced, prior),
  })
  const previous = check.data?.source
  function reset() {
    setMissing('')
    setConfirmed(false)
    setForced([])
    check.reset()
  }
  const { audit, source } = check.data ?? {}
  const changed = JSON.stringify(forced) !== JSON.stringify(source?.resynth_cues)
  const job = jobs.current ?? jobs.last
  const ours = job && (job.request.kind as string) === 'dub' ? job : undefined
  const lastId = ours?.state === 'done' ? ours.result?.history_id : null
  const opened = useRef(jobs.last?.job_id)
  useEffect(() => {
    if (lastId && opened.current !== ours?.job_id) go('long-tieng', { history: lastId })
  }, [lastId, ours?.job_id])
  const voices = library.data?.voices.filter((v) => v.status !== 'retired')
  const selected = voices?.find((v) => v.voice_id === voice)
  if (library.error && history.error && !library.data && !history.data)
    return (
      <>
        <h2 className="sr-only">Lồng tiếng</h2>
        <section className="surface">
          <PageState
            message={library.error.message}
            retry={() => {
              void library.refetch()
              void history.refetch()
              if (jobs.canRetry) void jobs.retry()
            }}
          />
        </section>
      </>
    )
  return (
    <>
      <h2 className="sr-only">Lồng tiếng</h2>
      <p className="notice mt-1">
        Kiểm tra mốc và thời lượng trước khi tạo giọng. Bỏ trống phim để chỉ xuất âm thanh và phụ đề.
      </p>
      <section className="surface padded mt-6">
        <h3 className="item-title mb-3">Tệp và giọng đọc</h3>
        <fieldset disabled={check.isPending || jobs.busy} className="form-grid compact items-end">
          <label className={field}>
            Bảng mốc JSON hoặc SRT
            <span className="field file-picker">
              <span className="inline-flex gap-2 items-center shrink-0">
                <FileUp aria-hidden />
                Chọn tệp
              </span>
              <span className="meta truncate" title={table?.name}>
                {table?.name || 'Chưa chọn'}
              </span>
              <input
                ref={tableInput}
                aria-label="Bảng mốc JSON hoặc SRT"
                type="file"
                accept=".json,.srt"
                onChange={(e) => {
                  reset()
                  setTable(e.target.files?.[0])
                }}
              />
            </span>
          </label>
          <label className={field}>
            Phim MP4 (tùy chọn)
            <span className="field file-picker">
              <span className="inline-flex gap-2 items-center shrink-0">
                <FileUp aria-hidden />
                Chọn phim
              </span>
              <span className="meta truncate" title={video?.name}>
                {video?.name || 'Chưa chọn'}
              </span>
              <input
                aria-label="Phim MP4"
                type="file"
                accept=".mp4"
                onChange={(e) => {
                  reset()
                  setVideo(e.target.files?.[0])
                }}
              />
            </span>
          </label>
          <label className={field}>
            Giọng đọc
            <FieldSelect
              name="voice"
              title={selected?.display_name}
              value={voice}
              onChange={(e) => {
                reset()
                setVoice(e.target.value)
              }}
            >
              <option value="">{library.isPending ? 'Đang tải giọng…' : 'Chọn giọng trong kho'}</option>
              {voices?.map((v) => (
                <option key={v.voice_id} value={v.voice_id} title={v.display_name}>
                  {displayVoice(v.display_name)}
                </option>
              ))}
            </FieldSelect>
          </label>
          <button
            className={(audit ? 'btn' : 'btn-primary') + ' justify-self-end'}
            aria-disabled={!table || !selected}
            disabled={check.isPending || jobs.busy || library.isPending || !!library.error}
            onClick={(e) => {
              if (!table || !selected) {
                setMissing(!table ? 'Hãy chọn bảng mốc JSON hoặc SRT.' : 'Hãy chọn giọng đọc.')
                if (!table) tableInput.current?.focus()
                else e.currentTarget.closest('fieldset')?.querySelector('select')?.focus()
                return
              }
              setConfirmed(false)
              check.mutate(previous)
            }}
          >
            <FileCheck aria-hidden />
            {check.isPending ? 'Đang kiểm tra…' : audit ? 'Kiểm tra lại' : 'Kiểm tra mốc'}
          </button>
        </fieldset>
        {missing && (
          <p className="meta mt-2" role="status">
            {missing}
          </p>
        )}
        {selected?.rights.license_warning && <p className="notice">{selected.rights.license_warning}</p>}
        {library.error && <PageState message={library.error.message} retry={() => library.refetch()} />}
        <div className="flex flex-wrap items-center gap-3 empty:hidden mt-3">
          {ours && jobs.busy && (
            <>
              <span role="status">{describe(ours)}</span>
              <button
                className="btn warn"
                disabled={jobs.cancel.isPending}
                onClick={() => jobs.cancel.mutate(ours.job_id)}
              >
                Hủy việc
              </button>
            </>
          )}
          {ours && !jobs.busy && !lastId && <span role="status">{describe(ours)}</span>}
          {!jobs.offline && jobs.canRetry && (
            <button className="btn" onClick={() => jobs.retry()}>
              Kết nối lại
            </button>
          )}
        </div>
        {[check.error?.message, jobs.issue, !jobs.offline && jobs.problem, jobs.cancel.error?.message].map(
          (e, i) =>
            e && (
              <p key={i} role="alert" className="mt-3 whitespace-pre-line">
                {e}
              </p>
            ),
        )}
      </section>
      {audit && source && (
        <section className="surface padded mt-6">
          <h3 className="item-title mb-3">Kế hoạch · {audit.plan.length} câu</h3>
          {audit.errors.map((e, i) => (
            <p key={i} role="alert">
              {e}
            </p>
          ))}
          {audit.warnings.length > 0 && (
            <details className="mb-4">
              <summary className="cursor-pointer text-(--warning)">
                {audit.warnings.length} cảnh báo cần xem
              </summary>
              {audit.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </details>
          )}
          {audit.plan.map((r) => (
            <div key={r.cue_id} className={rowStyle + ' md:grid-cols-[10rem_1fr_16rem]'}>
              <div>
                <strong>{r.cue_id}</strong>
                <small>
                  {stamp(r.start)} – {stamp(r.end)}
                </small>
              </div>
              <div>
                {displayScript(r.text)}
                <small className="mt-1">
                  {r.measured_sec != null ? 'WAV' : 'Dự báo'} {seconds(r.measured_sec ?? r.forecast_sec)} · Có
                  thể đọc trong {seconds(r.available_sec)}
                </small>
                {!r.fits_at_tempo && (
                  <span className="text-(--warning)">
                    Không vừa ở tốc độ gốc của dự án
                    {r.needed_tempo ? ' · Cần ' + r.needed_tempo.toFixed(2) + '×' : ''}
                  </span>
                )}
              </div>
              <div>
                <strong className={r.action === 'shorten' ? 'text-(--warning)' : ''}>
                  {actions[r.action]}
                  {r.cache_action && ' · ' + actions[r.cache_action]}
                </strong>
                <small>{r.reason}</small>
                {r.measured_sec != null && (
                  <label className="flex gap-2 items-center min-h-11">
                    <input
                      className="form-check"
                      type="checkbox"
                      disabled={jobs.busy}
                      checked={forced.includes(r.cue_id)}
                      onChange={(e) => {
                        setConfirmed(false)
                        setForced(
                          e.target.checked ? [...forced, r.cue_id] : forced.filter((id) => id !== r.cue_id),
                        )
                      }}
                    />
                    Tạo lại câu {r.cue_id}
                  </label>
                )}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-4 py-4 border-t border-(--border)">
            {changed ? (
              <button
                className="btn-primary"
                disabled={check.isPending || jobs.busy}
                onClick={() => check.mutate(previous)}
              >
                Kiểm tra lại lựa chọn
              </button>
            ) : (
              <label className="flex items-center gap-2 min-h-11">
                <input
                  className="form-check"
                  type="checkbox"
                  checked={confirmed}
                  disabled={jobs.busy}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                Tôi xác nhận kế hoạch cho {audit.plan.length} câu
              </label>
            )}
            <button
              className={changed ? 'btn' : 'btn-primary'}
              disabled={!audit.ok || !confirmed || changed || jobs.busy || !!jobs.problem}
              onClick={() => {
                jobs.submit({
                  ...source,
                  kind: 'dub',
                  plan_id: audit.plan_id,
                  confirmed_cues: audit.plan.map((r) => r.cue_id),
                })
                setConfirmed(false)
                check.reset()
              }}
            >
              Bắt đầu lồng tiếng
            </button>
          </div>
        </section>
      )}
      <section className="surface padded mt-6">
        <h3 className="item-title mb-3">Bản lồng tiếng gần đây</h3>
        {history.error && <PageState message={history.error.message} retry={() => history.refetch()} />}
        {history.isPending && <PageState message="Đang tải lịch sử…" />}
        {history.data?.items.length === 0 && (
          <PageState message="Chưa có bản lồng tiếng." icon={History}>
            <button
              className="btn"
              disabled={jobs.busy || check.isPending}
              onClick={() => tableInput.current?.click()}
            >
              Chọn tệp
            </button>
          </PageState>
        )}
        {history.data?.items.map((h) => (
          <a
            key={h.history_id}
            href={'#/long-tieng?history=' + encodeURIComponent(h.history_id)}
            className="row divided dub-record"
          >
            <span className="min-w-0">
              <span className="block truncate" title={displayScript(h.text_preview) || h.job_label}>
                {displayScript(h.text_preview) || h.job_label}
              </span>
              <small>
                {joinMeta(new Date(h.created_at).toLocaleString('vi-VN'), h.voice_name?.trim() || h.voice_id)}
              </small>
            </span>
            <span className="meta report-link inline-flex items-center gap-2">
              {h.clipped_cue_count
                ? 'Tràn ' + h.clipped_cue_count + ' câu'
                : h.needs_review_count
                  ? 'Nghe lại ' + h.needs_review_count + ' câu'
                  : 'Xem báo cáo'}
              <ChevronRight aria-hidden />
            </span>
          </a>
        ))}
      </section>
    </>
  )
}

function Review({ id }: { id: string }) {
  const query = useQuery({ queryKey: ['dub', id], queryFn: () => api<Report>(dubPath(id) + '/report') })
  const video = useRef<HTMLVideoElement>(null)
  const [issue, setIssue] = useState('')
  const [onlyFlags, setFilter] = useState(false)
  const report = query.data
  const clipped = (r: Row) => r.clipped || !!r.clipped_ms || report?.clipped_cues.includes(r.cue_id)
  const flagged = (r: Row) => clipped(r) || r.overrun_ms > 0 || r.flags.length > 0
  function play(row: Row, film: boolean, warning = false) {
    const start = row.actual[0]
    const player = usePlayback.getState()
    setIssue('')
    player.select(null)
    const el = video.current
    if ((film || warning) && el) {
      el.muted = !film
      el.currentTime = start
      void el.play().catch((error: DOMException) => {
        if (error.name !== 'AbortError') setIssue('Không phát được phim. Hãy kiểm tra tệp MP4.')
      })
    }
    if (!film && row.voice_asset_id) {
      if (!warning) el?.pause()
      player.select({
        id: row.voice_asset_id,
        startAt: start,
        source: 'Bản tạo',
        title: 'Giọng riêng · ' + row.cue_id,
      })
    }
  }
  return (
    <>
      <a className="btn" href="#/long-tieng">
        <ArrowLeft aria-hidden />
        Lồng tiếng
      </a>
      {query.error && <PageState message={query.error.message} retry={() => query.refetch()} />}
      {query.isPending && <PageState message="Đang mở báo cáo…" />}
      {report && (
        <>
          <div className="mt-3 flex items-center flex-wrap gap-3">
            <h2 className="mr-auto">Kiểm bản ghép</h2>
            {(['wav', 'mp4', 'srt'] as const).map(
              (ext) =>
                report.assets[ext] && (
                  <a
                    className="btn"
                    key={ext}
                    download={'long-tieng.' + ext}
                    href={asset(report.assets[ext]!)}
                  >
                    Tải {ext.toUpperCase()}
                  </a>
                ),
            )}
          </div>
          <p className="mt-2 text-(--warning)" role="status">
            {report.clipped_cues.length || report.cues.some(clipped)
              ? 'Bản nháp bị tràn mốc. Cần sửa trước khi xuất.'
              : !report.export_ok
                ? 'Bản nháp chưa đủ điều kiện xuất.'
                : report.review_required
                  ? 'Bản nháp cần nghe lại.'
                  : 'Bản nháp chờ nghe duyệt.'}
          </p>
          {report.license_warning && <p className="notice">{report.license_warning}</p>}
          <div className={report.assets.mp4 ? 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]' : ''}>
            {report.assets.mp4 && (
              <div className="lg:col-start-2 lg:row-start-1 lg:sticky lg:top-0 self-start pt-4">
                <video
                  ref={video}
                  aria-label="Phim đã ghép"
                  className="bg-black w-full max-h-[52vh] rounded-md"
                  src={asset(report.assets.mp4)}
                  controls
                  playsInline
                  preload="metadata"
                  onPlay={(e) => {
                    if (!e.currentTarget.muted) usePlayback.getState().select(null)
                  }}
                  onVolumeChange={(e) => {
                    if (!e.currentTarget.muted && !e.currentTarget.paused) usePlayback.getState().select(null)
                  }}
                  onError={() => setIssue('Không mở được phim đã ghép.')}
                />
                {issue && <p role="alert">{issue}</p>}
              </div>
            )}
            <div className="surface padded lg:row-start-1 mt-4">
              <label className="flex items-center gap-2 min-h-12">
                <input
                  className="form-check"
                  type="checkbox"
                  checked={onlyFlags}
                  onChange={(e) => setFilter(e.target.checked)}
                />
                Chỉ hiện cảnh báo ({report.cues.filter(flagged).length}/{report.cues.length})
              </label>
              {report.cues
                .filter((r) => !onlyFlags || flagged(r))
                .map((r) => (
                  <article key={r.cue_id} className={rowStyle + ' md:grid-cols-[10rem_1fr]'}>
                    <div>
                      <strong>{r.cue_id}</strong>
                      <small>
                        {stamp(r.actual[0])} – {stamp(r.actual[1])}
                      </small>
                      <div className="flex flex-wrap mt-2 gap-2">
                        <button className="btn" disabled={!r.voice_asset_id} onClick={() => play(r, false)}>
                          <AudioLines aria-hidden />
                          Giọng riêng
                        </button>
                        {report.assets.mp4 && (
                          <button className="btn" onClick={() => play(r, true)}>
                            <Film aria-hidden />
                            Phim
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p>{displayScript(r.script)}</p>
                      <small className="my-1">
                        Tự nhiên {seconds(r.natural_sec)} · Sau co {seconds(r.fitted_sec)} · Đã ghép{' '}
                        {seconds(r.actual_sec)}{' '}
                        {r.tempo_used && '· ' + r.tempo_used.toLocaleString('vi-VN') + '×'}
                      </small>
                      <small>Máy chép giọng riêng · {r.voice_asr || 'Chưa có'}</small>
                      <small>Máy chép bản ghép · {r.mix_asr || 'Chưa có'}</small>
                      {flagged(r) && (
                        <button
                          className="warn text-left mt-2"
                          onClick={() => play(r, !r.voice_asset_id, true)}
                          disabled={!r.voice_asset_id && !report.assets.mp4}
                        >
                          <TriangleAlert aria-hidden />
                          <span>
                            {clipped(r) && (
                              <strong className="block">
                                Tràn mốc{r.clipped_ms ? ' ' + r.clipped_ms + ' ms' : ''}
                              </strong>
                            )}
                            {r.overrun_ms > 0 && (
                              <span className="block">
                                Lời đọc vượt mốc kết thúc{' '}
                                <span className="whitespace-nowrap tabular-nums">
                                  {r.overrun_ms.toLocaleString('vi-VN')} ms
                                </span>
                              </span>
                            )}
                            {joinMeta(...r.flags)}
                          </span>
                        </button>
                      )}
                      <Editor row={r} report={report} />
                    </div>
                  </article>
                ))}
            </div>
          </div>
        </>
      )}
    </>
  )
}

function Editor({ row, report }: { row: Row; report: Report }) {
  const [value, setValue] = useState<Choice['decision'] | ''>(row.choice?.decision ?? '')
  const [note, setNote] = useState(row.choice?.note ?? '')
  const cache = useQueryClient()
  const save = useMutation({
    mutationFn: (choice: Choice) => saveChoice(report, row.cue_id, choice),
    onSuccess: (choice) =>
      cache.setQueryData<Report>(['dub', report.history_id], (current) =>
        current && current.revision === report.revision
          ? { ...current, cues: current.cues.map((r) => (r.cue_id === row.cue_id ? { ...r, choice } : r)) }
          : current,
      ),
  })
  const saved = row.choice?.decision === value && row.choice?.note === note
  return (
    <div className="mt-3 flex flex-wrap gap-2 items-center">
      <FieldSelect
        className="max-w-full"
        disabled={save.isPending}
        aria-label={'Quyết định ' + row.cue_id}
        value={value}
        onChange={(e) => setValue(e.target.value as Choice['decision'])}
      >
        <option value="">Chưa quyết định</option>
        {Object.entries(decisions).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </FieldSelect>
      <input
        className="field min-w-0 flex-1 basis-32"
        disabled={save.isPending}
        aria-label={'Ghi chú ' + row.cue_id}
        placeholder="Ghi chú…"
        maxLength={2000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <button
        className="btn"
        disabled={!value || saved || save.isPending}
        onClick={() => value && save.mutate({ decision: value, note })}
      >
        <Save aria-hidden />
        {saved ? 'Đã lưu' : save.isPending ? 'Đang lưu…' : 'Lưu'}
      </button>
      {save.error && <p role="alert">{save.error.message}</p>}
    </div>
  )
}
