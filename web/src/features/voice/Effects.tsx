import { QueryFailure } from '../../shell/PageState'
import { displayScript, displayVoice, joinMeta } from '../../shared/display'
import './Effects.css'
import { FieldSelect } from '../../shared/FieldSelect'
import { useEffect, useState } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AudioLines,
  CircleAlert,
  SlidersHorizontal,
  ArrowDown,
  ArrowUp,
  Download,
  Plus,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react'
import { api, asset, shortName, states, type HistoryItem, type HistoryPage } from '../../shared/api'
import { useApp } from '../../shell/app'
import { useRoute } from '../../shell/route'
import { active } from '../../shared/jobs'
import { Listen, usePlayback } from '../../shared/Player'
import {
  readEffectJob,
  saveChain,
  submitEffect,
  type Catalog,
  type Chain,
  type Line,
  type Render,
  type Step,
} from './api/effects'

const recordedAt = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

function historyLabel(item: HistoryItem, full = false) {
  const voice = item.voice_name?.trim() || item.voice_id
  // The option text uses the short preview; the full label (title) needs the whole script.
  const text = displayScript(full ? item.text || item.text_preview : item.text_preview || item.text)
  const excerpt = full || text.length <= 48 ? text : text.slice(0, 47).trimEnd() + '…'
  const date = new Date(item.created_at)
  return joinMeta(
    full || !voice
      ? voice
      : /^\d{8,}/.test(voice)
        ? displayVoice(voice)
        : shortName({ display_name: voice, voice_id: item.voice_id ?? voice }),
    excerpt,
    Number.isFinite(+date) ? recordedAt.format(date) : null,
    full || (!voice && !text) ? item.job_label : null,
  )
}

const row = 'flex items-center flex-wrap gap-2'
const rule = 'border-t border-(--border) py-4'
const styles = { calm: 'Điềm tĩnh', energetic: 'Sôi nổi', question: 'Hỏi' }
const num = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 })

function Audition({ result }: { result: Render }) {
  const { comparison, take, history_id } = result
  const selected = usePlayback((s) => s.track?.id)
  const [choice, choose] = useState(0)
  const tracks = comparison.assets.map((id, i) => ({
    id,
    effectsHistory: history_id,
    source: 'Bản tạo' as const,
    title: take
      ? i
        ? 'Bật hiệu ứng'
        : 'Tắt hiệu ứng'
      : (i ? 'Câu mới' : 'Câu gốc') + ' · Câu ' + ((result.index ?? 0) + 1),
  }))
  const qa = take?.qa
  function pick(i: number) {
    choose(i)
    if (selected !== tracks[i].id) usePlayback.getState().select(tracks[i])
  }
  return (
    <div className={rule}>
      <strong className="block wrap-anywhere">
        {result.name || 'Câu ' + ((result.index ?? 0) + 1)}
      </strong>
      <div className={row + ' my-2'}>
        {tracks.map((track, i) => (
          <button
            key={track.id}
            className="btn"
            aria-pressed={selected === track.id}
            onClick={() => usePlayback.getState().select(track)}
          >
            {i ? 'B' : 'A'} · {track.title}
          </button>
        ))}
      </div>
      <small>Đã cân độ lớn · {comparison.lufs.map(num).join(' / ')} LUFS</small>
      {take ? (
        <a href={asset(take.assets.wav)} download className="accent">
          <Download aria-hidden />
          Tải WAV đã xử lý
        </a>
      ) : (
        <div className={row + ' mt-2'}>
          <button className="btn" disabled={choice === 1} onClick={() => pick(1)}>
            Chọn câu mới
          </button>
          <button className="btn" disabled={!choice} onClick={() => pick(0)}>
            <Undo2 aria-hidden />
            Hoàn tác
          </button>
          <small role="status">Đang chọn nghe câu {choice ? 'mới' : 'gốc'} trong phiên này.</small>
        </div>
      )}
      {qa && (
        <>
          <small>
            {qa.voice_over_music_db == null
              ? 'Chưa đo được nhạc nền.'
              : 'Giọng so với nền (ước tính) · ' + num(qa.voice_over_music_db) + ' dB'}
          </small>
          {qa.audio_flags.length ? (
            <details open className="mt-2 text-(--warning)">
              <summary className="cursor-pointer">{qa.audio_flags.length} vị trí cần nghe lại</summary>
              <ul className="max-h-48 overflow-auto">
                {qa.audio_flags.map((flag, i) => (
                  <li key={i}>{joinMeta(num(flag.start_sec) + ' s', flag.detail)}</li>
                ))}
              </ul>
            </details>
          ) : (
            <small>Không phát hiện âm rời, khoảng lặng dài hoặc chạm đỉnh.</small>
          )}
        </>
      )}
      {!!result.needs_review_count && <p className="text-(--warning)">Câu mới cần nghe duyệt.</p>}
    </div>
  )
}

function Editor({
  catalog,
  apply,
  blocked,
}: {
  catalog: Catalog
  apply: (chain: Chain) => void
  blocked: boolean
}) {
  const cache = useQueryClient()
  const { chains, controls } = catalog
  const [name, setName] = useState('')
  const [steps, setSteps] = useState<(Step & { key: string })[]>([])
  const [saved, setSaved] = useState<Chain>()
  const [type, setType] = useState(Object.keys(controls)[0])
  function edit(next: typeof steps) {
    setSteps(next)
    setSaved(undefined)
    save.reset()
  }
  const save = useMutation({
    mutationFn: () =>
      saveChain(
        name,
        steps.map(({ type, params }) => ({ type, params })),
      ),
    onSuccess: (chain) => {
      setSaved(chain)
      setName(chain.name)
      cache.invalidateQueries({ queryKey: ['effects', 'catalog'] })
    },
  })
  function move(i: number, delta: number) {
    const next = steps.slice()
    next.splice(i + delta, 0, ...next.splice(i, 1))
    edit(next)
  }
  function add() {
    const params = Object.fromEntries(Object.entries(controls[type][1]).map(([k, v]) => [k, v[4]]))
    edit([...steps, { key: crypto.randomUUID(), type, params }])
  }
  return (
    <section className="surface padded">
      <h3 className="item-title mb-4">Chuỗi hiệu ứng</h3>
      <fieldset disabled={save.isPending} className="min-w-0">
        <div className="form-grid fx-fields items-end">
          <div>
            <label className="block mb-1" htmlFor="fx-chain">
              Bộ đã lưu
            </label>
            <div className={row}>
              <FieldSelect
                id="fx-chain"
                aria-label="Bộ đã lưu"
                title={
                  saved
                    ? joinMeta(saved.name, saved.steps.length + ' bước', saved.chain_id.slice(-5))
                    : 'Bộ mới'
                }
                className="flex-1"
                value={saved?.chain_id ?? ''}
                onChange={(e) => {
                  const chain = chains.find((c) => c.chain_id === e.target.value)
                  edit((chain?.steps ?? []).map((s) => ({ ...s, key: crypto.randomUUID() })))
                  setName(chain?.name ?? '')
                  setSaved(chain)
                }}
              >
                <option value="">Bộ mới</option>
                {chains.map((c) => (
                  <option key={c.chain_id} value={c.chain_id}>
                    {joinMeta(c.name, c.steps.length + ' bước', c.chain_id.slice(-5))}
                  </option>
                ))}
              </FieldSelect>
              <a className="btn" download="effects.json" href="/v1/effects">
                <Download aria-hidden />
                Sao lưu
              </a>
            </div>
          </div>
          <label className="block">
            Tên bộ hiệu ứng
            <input
              id="fx-name"
              name="chain_name"
              autoComplete="off"
              className="field"
              value={name}
              maxLength={80}
              placeholder="Ví dụ, Giọng kể ấm…"
              onChange={(e) => {
                setName(e.target.value)
                edit(steps)
              }}
            />
          </label>
        </div>
        <ol className="mt-4">
          {steps.map((s, i) => (
            <li key={s.key} className={rule}>
              <div className={row}>
                <strong className="mr-auto">
                  <span className="meta mr-3">{i + 1}</span>
                  {controls[s.type][0]}
                </strong>
                <div className="flex">
                  <button
                    disabled={!i}
                    className="icon-btn"
                    title={'Đưa bước ' + (i + 1) + ' lên'}
                    aria-label={'Đưa bước ' + (i + 1) + ' lên'}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp aria-hidden />
                  </button>
                  <button
                    disabled={i === steps.length - 1}
                    className="icon-btn"
                    title={'Đưa bước ' + (i + 1) + ' xuống'}
                    aria-label={'Đưa bước ' + (i + 1) + ' xuống'}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown aria-hidden />
                  </button>
                  <button
                    className="icon-btn warn"
                    title={'Xóa bước ' + (i + 1)}
                    aria-label={'Xóa bước ' + (i + 1)}
                    onClick={() => edit(steps.filter((x) => x !== s))}
                  >
                    <Trash2 aria-hidden />
                  </button>
                </div>
              </div>
              {Object.entries(controls[s.type][1]).map(([k, [label, min, max, step, , unit]]) => (
                <label
                  key={k}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-3 mt-2 sm:grid-cols-[8rem_1fr_6rem]"
                >
                  {label}
                  <input
                    className="w-full col-span-2 row-start-2 h-7 sm:col-span-1 sm:row-start-auto"
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={s.params[k]}
                    aria-label={label + ' bước ' + (i + 1)}
                    onChange={(e) =>
                      edit(
                        steps.map((x) =>
                          x === s ? { ...x, params: { ...x.params, [k]: +e.target.value } } : x,
                        ),
                      )
                    }
                  />
                  <span className="text-right">
                    {num(s.params[k])} {unit}
                  </span>
                </label>
              ))}
            </li>
          ))}
        </ol>
        <div className={rule}>
          <label className="meta block mb-1" htmlFor="fx-type">
            Hiệu ứng cần thêm
          </label>
          <div className={row}>
            <FieldSelect
              id="fx-type"
              aria-label="Hiệu ứng cần thêm"
              title={controls[type]?.[0]}
              className="flex-1"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {Object.entries(controls).map(([k, [label]]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </FieldSelect>
            <button className="btn" disabled={steps.length >= 16 || !controls[type]} onClick={add}>
              <Plus aria-hidden />
              Thêm bước
            </button>
          </div>
        </div>
        <div className={row}>
          <button
            className="btn"
            id="fx-save"
            disabled={!steps.length || !name.trim() || !!saved}
            onClick={() => save.mutate()}
          >
            <Save aria-hidden />
            {save.isPending ? 'Đang lưu…' : saved ? 'Đã lưu' : 'Lưu bộ'}
          </button>
          <button
            className="btn-primary ml-auto"
            disabled={blocked || save.isPending}
            aria-disabled={!saved}
            onClick={() => {
              if (saved) apply(saved)
              else
                document
                  .getElementById(!name.trim() ? 'fx-name' : !steps.length ? 'fx-type' : 'fx-save')
                  ?.focus()
            }}
          >
            <AudioLines aria-hidden />
            Áp lên bản gốc
          </button>
        </div>
        {save.error && (
          <p className="warn mt-3" role="alert">
            <CircleAlert aria-hidden className="inline text-(--faint) mr-2" />
            {save.error.message}
          </p>
        )}
        <small role="status" className="mt-3">
          {saved ? 'Mỗi lần áp tạo một tệp WAV riêng.' : 'Đặt tên, thêm bước rồi lưu để áp dụng.'}
        </small>
      </fieldset>
    </section>
  )
}

function Measures({ value }: { value: Line['current'] }) {
  return (
    value && (
      <span>
        {num(value.f0_mean_hz)} Hz · {num(value.f0_range_st)} bán âm · {num(value.energy_db)} dB ·{' '}
        {num(value.syl_per_sec)} âm tiết/s
      </span>
    )
  )
}

export default function EffectsPage() {
  const cache = useQueryClient()
  const { jobs } = useApp()
  const { params } = useRoute()
  const [choice, setChoice] = useState(params.get('history_id') ?? '')
  const [analyze, setAnalyze] = useState(false)
  const [result, setResult] = useState<Render>()
  const [auditions, setAuditions] = useState<Record<string, Render>>({})
  const history = useInfiniteQuery({
    queryKey: ['history', 'effects'],
    initialPageParam: '',
    queryFn: ({ pageParam }) => api<HistoryPage>('history?cursor=' + encodeURIComponent(pageParam)),
    getNextPageParam: (p) => p.next_cursor,
  })
  const items = history.data?.pages.flatMap((p) => p.items).filter((x) => x.assets.wav) ?? []
  const source = choice ? items.find((x) => x.history_id === choice) : items[0]
  const id = source?.history_id
  const catalog = useQuery({ queryKey: ['effects', 'catalog'], queryFn: () => api<Catalog>('effects') })
  const saved = useQuery({
    queryKey: ['effects', 'detail', id],
    queryFn: () => api<{ result: Render | null }>('effects/' + id),
    enabled: !!id,
  })
  const analysis = useQuery({
    queryKey: ['effects', 'lines', id],
    queryFn: () => api<{ lines: Line[] }>('effects/' + id + '/prosody'),
    enabled: !!id && analyze,
  })
  const submit = useMutation({
    mutationFn: (input: Chain | Line) => {
      if (!id) throw new Error('Chọn một bản có tệp WAV.')
      return submitEffect(id, input)
    },
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['queue'] })
    },
  })
  const jobId = submit.data?.job_id
  const status = useQuery({
    queryKey: ['effects', 'job', jobId],
    enabled: !!jobId,
    queryFn: () => readEffectJob(jobId!),
    refetchInterval: (q) => (q.state.data && active(q.state.data) ? 650 : false),
  })
  const job = status.data
  const busy = submit.isPending || (!!jobId && (!job || active(job)))
  const blocked = busy || !id || !!jobs.problem
  useEffect(() => {
    if (job?.state === 'done' && job.result?.comparison) {
      const completed = job.result
      if (completed.index != null && submit.variables && 'version' in submit.variables) {
        const key = submit.variables.version + ':' + completed.index
        setAuditions((previous) => ({ ...previous, [key]: completed }))
      } else setResult(completed)
      cache.invalidateQueries({ queryKey: ['history'] })
    }
  }, [job, cache, submit.variables])
  function run(input: Chain | Line) {
    if (blocked) return
    if (
      'style' in input &&
      (!input.style ||
        !window.confirm(
          'Tạo lại riêng câu ' +
            (input.index + 1) +
            ' với mẫu ' +
            styles[input.style] +
            '?\n\n' +
            displayScript(input.text),
        ))
    )
      return
    setChoice(id)
    submit.mutate(input)
  }
  const loadError = history.error || catalog.error || saved.error
  function retry() {
    if (history.error) history.refetch()
    if (catalog.error) catalog.refetch()
    if (saved.error) saved.refetch()
    if (jobs.canRetry) jobs.retry()
  }
  const shown = result ?? saved.data?.result
  const error = submit.error || status.error || jobs.cancel.error
  return (
    <main className="page page-effects" aria-label="Hiệu ứng">
      <div className="max-w-[1200px] grid gap-6 wrap-anywhere">
        <h2 className="sr-only">Hiệu ứng & sắc thái</h2>
        {(loadError || jobs.canRetry) && (
          <QueryFailure message={loadError?.message || jobs.problem} retry={retry} />
        )}
        <section className="surface padded">
          <h3 className="item-title mb-3">
            <label htmlFor="fx-source">Bản trong lịch sử</label>
          </h3>
          <div className={row + ' mb-2'}>
            <FieldSelect
              className="flex-1"
              title={source && historyLabel(source, true)}
              id="fx-source"
              value={id ?? ''}
              disabled={busy || !items.length}
              onChange={(e) => {
                setChoice(e.target.value)
                setResult(undefined)
                setAnalyze(false)
                submit.reset()
              }}
            >
              {!id && (
                <option value="">
                  {history.isLoading
                    ? 'Đang tải…'
                    : choice
                      ? 'Chọn lại bản trong lịch sử'
                      : 'Chưa có bản WAV'}
                </option>
              )}
              {items.map((item) => (
                <option key={item.history_id} value={item.history_id} title={historyLabel(item, true)}>
                  {historyLabel(item)}
                </option>
              ))}
            </FieldSelect>
            {source?.assets.wav && (
              <Listen
                label="bản đã chọn"
                track={{ id: source.assets.wav, title: source.job_label, source: 'Bản tạo' }}
              />
            )}
            {history.hasNextPage && (
              <button
                className="btn"
                disabled={history.isFetching}
                onClick={() => history.fetchNextPage()}
              >
                Tải thêm
              </button>
            )}
          </div>
          {source && <small className="wrap-anywhere">{displayScript(source.text_preview)}</small>}
          {!source && !history.error && !history.isPending && !history.hasNextPage && !items.length && (
            <a className="btn" href="#/tao-giong">
              <AudioLines aria-hidden />
              Tạo giọng
            </a>
          )}
        </section>
        <div role="status" className={row + ' empty:hidden meta'}>
          {(!jobs.canRetry && jobs.problem) ||
            (submit.isPending
              ? 'Đang gửi…'
              : job && job.state !== 'done'
                ? job.error || states[job.state]
                : '')}
          {job && active(job) && (
            <button className="btn warn" onClick={() => jobs.cancel.mutate(job.job_id)}>
              Hủy việc
            </button>
          )}
          {error && (
            <p className="warn" role="alert">
              <CircleAlert aria-hidden className="inline text-(--faint) mr-2" />
              {error.message}
            </p>
          )}
          {status.error && (
            <button className="btn" onClick={() => status.refetch()}>
              Kiểm tra lại
            </button>
          )}
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {catalog.data ? (
            <Editor catalog={catalog.data} apply={run} blocked={blocked} />
          ) : (
            <p className="surface padded meta flex items-center gap-3" role="status">
              <SlidersHorizontal aria-hidden className="text-(--faint)" />
              {catalog.isLoading ? 'Đang tải hiệu ứng…' : 'Chưa có bộ hiệu ứng.'}
            </p>
          )}
          <div className="grid gap-6 min-w-0">
            <section className="surface padded">
              <h3 className="item-title mb-3">Nghe A/B</h3>
              {shown ? (
                <Audition key={shown.history_id} result={shown} />
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <AudioLines aria-hidden className="text-(--faint)" />
                  <small className="flex-1">
                    Áp bộ hiệu ứng để nghe bản gốc và bản mới ở cùng độ lớn.
                  </small>
                  {catalog.data && (
                    <button className="btn" onClick={() => document.getElementById('fx-name')?.focus()}>
                      Chỉnh chuỗi
                    </button>
                  )}
                </div>
              )}
            </section>
            <section className="surface padded">
              <div className={row + ' justify-between'}>
                <h3 className="item-title">Sắc thái theo câu</h3>
                <button
                  className="btn"
                  disabled={!id || analysis.isFetching || busy}
                  onClick={() => (analyze ? analysis.refetch() : setAnalyze(true))}
                >
                  {analysis.isFetching ? 'Đang đo…' : 'Phân tích bản gốc'}
                </button>
              </div>
              {analysis.error && <p role="alert">{analysis.error.message}</p>}
              {!analyze && (
                <small className="mt-2">
                  So từng câu với mẫu của người nói. Chỉ tạo lại khi bạn xác nhận.
                </small>
              )}
              {analyze && analysis.data?.lines.length === 0 && (
                <small>Thiếu mốc câu hoặc lời gốc.</small>
              )}
              {analyze &&
                analysis.data?.lines.map((line) => {
                  const key = line.version + ':' + line.index
                  const pair = auditions[key]
                  return (
                    <article
                      key={key}
                      className={rule + ' mt-3 wrap-anywhere [content-visibility:auto]'}
                    >
                      <p>
                        <strong className="mr-2">{line.index + 1}</strong>
                        {displayScript(line.text)}
                      </p>
                      <div className={row + ' justify-between my-2'}>
                        <strong>{line.reason}</strong>
                        {line.style && (
                          <button className="btn" disabled={blocked} onClick={() => run(line)}>
                            Tạo lại · {styles[line.style]}
                          </button>
                        )}
                      </div>
                      {line.current && (
                        <small>
                          Câu · <Measures value={line.current} />
                        </small>
                      )}
                      {line.reference && (
                        <small>
                          Mẫu · <Measures value={line.reference} />
                        </small>
                      )}
                      {pair && <Audition key={pair.history_id} result={pair} />}
                    </article>
                  )
                })}
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
