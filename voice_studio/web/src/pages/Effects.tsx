import { useEffect, useState } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Download, Plus, Save, Trash2, Undo2 } from 'lucide-react'
import { api, asset, states, type HistoryPage } from '../api'
import { useApp, useRoute } from '../app'
import { active } from '../jobs'
import { Listen, usePlayback } from '../Player'
import {
  readEffectJob,
  saveChain,
  submitEffect,
  type Catalog,
  type Chain,
  type Line,
  type Render,
  type Step,
} from '../api/effects'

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
      <strong className="block wrap-anywhere">{result.name || 'Câu ' + ((result.index ?? 0) + 1)}</strong>
      <div className={row + ' my-2'}>
        {tracks.map((track, i) => (
          <button
            key={track.id}
            className="tool"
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
          <button className="tool" disabled={choice === 1} onClick={() => pick(1)}>
            Chọn câu mới
          </button>
          <button disabled={!choice} onClick={() => pick(0)}>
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
                  <li key={i}>
                    {num(flag.start_sec)} s · {flag.detail}
                  </li>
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
    <section className="min-w-0">
      <h2 className="mb-4">Chuỗi hiệu ứng</h2>
      <fieldset disabled={save.isPending} className="min-w-0">
        <div className={row}>
          <select
            aria-label="Bộ đã lưu"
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
                {c.name} · {c.steps.length} bước · {c.chain_id.slice(-5)}
              </option>
            ))}
          </select>
          <a className="tool" download="effects.json" href="/v1/effects">
            <Download aria-hidden />
            Sao lưu
          </a>
        </div>
        <label className="mt-4 block">
          Tên bộ hiệu ứng
          <input
            name="chain_name"
            autoComplete="off"
            className="tool w-full mt-1"
            value={name}
            maxLength={80}
            placeholder="Ví dụ, Giọng kể ấm…"
            onChange={(e) => {
              setName(e.target.value)
              edit(steps)
            }}
          />
        </label>
        <ol className="mt-5">
          {steps.map((s, i) => (
            <li key={s.key} className={rule}>
              <div className={row}>
                <strong className="mr-auto">
                  <span className="accent mr-3">{i + 1}</span>
                  {controls[s.type][0]}
                </strong>
                <div className="flex">
                  <button
                    disabled={!i}
                    aria-label={'Đưa bước ' + (i + 1) + ' lên'}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    disabled={i === steps.length - 1}
                    aria-label={'Đưa bước ' + (i + 1) + ' xuống'}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown />
                  </button>
                  <button
                    aria-label={'Xóa bước ' + (i + 1)}
                    onClick={() => edit(steps.filter((x) => x !== s))}
                  >
                    <Trash2 />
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
                  <span className="text-right accent">
                    {num(s.params[k])} {unit}
                  </span>
                </label>
              ))}
            </li>
          ))}
        </ol>
        <div className={rule + ' ' + row}>
          <select
            aria-label="Hiệu ứng cần thêm"
            className="flex-1"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {Object.entries(controls).map(([k, [label]]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <button className="tool" disabled={steps.length >= 16} onClick={add}>
            <Plus aria-hidden />
            Thêm bước
          </button>
        </div>
        <div className={row + ' mt-3'}>
          <button
            className="tool"
            disabled={!steps.length || !name.trim() || !!saved}
            onClick={() => save.mutate()}
          >
            <Save aria-hidden />
            {save.isPending ? 'Đang lưu…' : saved ? 'Đã lưu' : 'Lưu bộ'}
          </button>
          <button className="primary" disabled={!saved || blocked} onClick={() => saved && apply(saved)}>
            Áp lên bản gốc
          </button>
        </div>
        {save.error && <p role="alert">{save.error.message}</p>}
        <small className="mt-3">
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
          'Tạo lại riêng câu ' + (input.index + 1) + ' với mẫu ' + styles[input.style] + '?\n\n' + input.text,
        ))
    )
      return
    setChoice(id)
    submit.mutate(input)
  }
  const shown = result ?? saved.data?.result
  const error =
    history.error || catalog.error || saved.error || submit.error || status.error || jobs.cancel.error
  return (
    <main className="page" aria-label="Hiệu ứng">
      <div className="max-w-6xl mx-auto">
        <h1 className="mb-5">Hiệu ứng & sắc thái</h1>
        <div className={row + ' mb-2'}>
          <label htmlFor="fx-source">Bản trong lịch sử</label>
          <select
            className="flex-1 min-w-32"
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
                {history.isLoading ? 'Đang tải…' : choice ? 'Chọn lại bản trong lịch sử' : 'Chưa có bản WAV'}
              </option>
            )}
            {items.map((item) => (
              <option key={item.history_id} value={item.history_id}>
                {item.job_label} · {item.voice_name || item.voice_id} · {item.text_preview}
              </option>
            ))}
          </select>
          {source?.assets.wav && (
            <Listen
              label="bản đã chọn"
              track={{ id: source.assets.wav, title: source.job_label, source: 'Bản tạo' }}
            />
          )}
          {history.hasNextPage && (
            <button disabled={history.isFetching} onClick={() => history.fetchNextPage()}>
              Tải thêm
            </button>
          )}
        </div>
        {source && <small className="wrap-anywhere">{source.text_preview}</small>}
        <div role="status" className={row + ' my-3'}>
          {jobs.problem ||
            (submit.isPending
              ? 'Đang gửi…'
              : job && job.state !== 'done'
                ? job.error || states[job.state]
                : '')}
          {job && active(job) && <button onClick={() => jobs.cancel.mutate(job.job_id)}>Hủy việc</button>}
          {error && <p role="alert">{error.message}</p>}
          {status.error && <button onClick={() => status.refetch()}>Kiểm tra lại</button>}
        </div>
        <div className="grid gap-10 lg:grid-cols-2 border-t border-(--border) pt-6">
          {catalog.data ? (
            <Editor catalog={catalog.data} apply={run} blocked={blocked} />
          ) : (
            <p>{catalog.isLoading ? 'Đang tải hiệu ứng…' : 'Chưa có bộ hiệu ứng.'}</p>
          )}
          <section className="min-w-0">
            <h2 className="mb-3">Nghe A/B</h2>
            {shown ? (
              <Audition key={shown.history_id} result={shown} />
            ) : (
              <small>Áp bộ hiệu ứng để nghe bản gốc và bản mới ở cùng độ lớn.</small>
            )}
            <div className={rule + ' mt-6'}>
              <div className={row + ' justify-between'}>
                <h2>Sắc thái theo câu</h2>
                <button
                  className="tool"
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
              {analyze && analysis.data?.lines.length === 0 && <small>Thiếu mốc câu hoặc lời gốc.</small>}
              {analyze &&
                analysis.data?.lines.map((line) => {
                  const key = line.version + ':' + line.index
                  const pair = auditions[key]
                  return (
                    <article key={key} className={rule + ' mt-3 wrap-anywhere [content-visibility:auto]'}>
                      <p>
                        <strong className="accent mr-2">{line.index + 1}</strong>
                        {line.text}
                      </p>
                      <div className={row + ' justify-between my-2'}>
                        <strong>{line.reason}</strong>
                        {line.style && (
                          <button className="tool" disabled={blocked} onClick={() => run(line)}>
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
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
