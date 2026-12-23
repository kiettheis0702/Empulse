import { displayScript, displayVoice, joinMeta } from '../../shared/display'
import { useEffect, useRef, useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import {
  ArrowLeft,
  ChevronRight,
  Flag,
  FolderOpen,
  LockKeyhole,
  Pin,
  Save,
  Search,
  SkipForward,
  Undo2,
  AudioLines,
} from 'lucide-react'
import { useApp } from '../../shell/app'
import { go, useRoute } from '../../shell/route'
import { api, normalize, time, type Voice } from '../../shared/api'
import {
  changePin,
  labels,
  projectPath,
  takes,
  type Edits,
  type Line,
  type Project,
  type Summary,
} from './api/projects'
import { describe } from '../../shared/jobs'
import { Listen, usePlayback, type Track } from '../../shared/Player'
import { FieldSelect } from '../../shared/FieldSelect'
import { PageState } from '../../shell/PageState'
import './Projects.css'

const clock = (s: number) => time(s) + ',' + String(Math.floor(s * 100) % 100).padStart(2, '0')
const seconds = (s: number | null) =>
  s ? s.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' s' : '—'
const flagged = (line: Line) => line.marked || line.needs_review || line.stale || !!line.flags.length

export default function Projects() {
  const slug = useRoute().params.get('slug')
  return (
    <main className="page projects" aria-label="Dự án">
      {slug ? <Editor key={slug} slug={slug} /> : <Directory />}
    </main>
  )
}

function Directory() {
  const [term, set] = useState('')
  const list = useQuery({ queryKey: ['projects'], queryFn: () => api<{ projects: Summary[] }>('projects') })
  const items = list.data?.projects.filter((p) => normalize(p.title + ' ' + p.slug).includes(normalize(term)))
  return (
    <div className="max-w-[1200px]">
      <div className="project-bar mb-6 justify-end">
        <h2 className="sr-only">Dự án</h2>
        <label className="search field flex items-center gap-2">
          <Search aria-hidden />
          <input
            type="search"
            name="project"
            autoComplete="off"
            aria-label="Tìm dự án"
            placeholder="Tìm dự án…"
            value={term}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      <section className="surface padded">
        <h3 className="item-title mb-3">Danh sách dự án</h3>
        {list.isPending ? (
          <PageState message="Đang đọc danh sách…" />
        ) : list.error ? (
          <PageState message={list.error.message} retry={() => list.refetch()} />
        ) : !items?.length ? (
          <PageState
            icon={FolderOpen}
            message={term ? 'Không có dự án phù hợp.' : 'Chưa có dự án có lời đọc.'}
          >
            {term ? (
              <button className="btn" onClick={() => set('')}>
                Bỏ lọc
              </button>
            ) : (
              <button className="btn" onClick={() => list.refetch()}>
                Tải lại
              </button>
            )}
          </PageState>
        ) : (
          items.map((p) => (
            <a
              className="row divided project-row"
              key={p.slug}
              href={'#/du-an?' + new URLSearchParams({ slug: p.slug })}
            >
              <span className="min-w-0 flex-1">
                <span className="item-title">{p.title}</span>
                <small>{p.slug}</small>
              </span>
              <small className="whitespace-nowrap">{p.scene_count} cảnh</small>
              <ChevronRight aria-hidden />
            </a>
          ))
        )}
      </section>
    </div>
  )
}

function Editor({ slug }: { slug: string }) {
  const { jobs } = useApp()
  const path = projectPath(slug)
  const [idx, select] = useState(0)
  const [part, choose] = useState(0)
  const [mode, lock] = useState<boolean>()
  const [voice, pick] = useState<string>()
  const [edits, edit] = useState<Edits>({})
  const [pending, setPending] = useState(edits)
  const [base, setBase] = useState<string>()
  const [saved, setSaved] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const playing = usePlayback((s) => s.playing)
  const dirty = Object.keys(edits).length > 0
  const library = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
  })
  const initial = useQuery({ queryKey: ['projects', slug], queryFn: () => api<Project>(path) })
  const locked = mode ?? initial.data?.locked ?? false
  const plan = useQuery({
    queryKey: ['project-plan', slug, pending, locked, voice, initial.data?.revision],
    enabled: !!initial.data,
    queryFn: () => api<Project>(path + '/plan', { edits: pending, locked, voice }),
    placeholderData: (prev) => prev,
    gcTime: 5000,
  })
  const data = plan.data ?? initial.data
  const scene = data?.scenes[idx]
  const line = scene?.lines[part] ?? scene?.lines[0]
  const rows = data?.scenes.flatMap((s, i) => s.lines.map((l, j) => ({ l, i, j }))) ?? []
  const errorCount = rows.filter(({ l }) => flagged(l)).length
  const scope = { project_id: slug, scene_id: scene?.id ?? '', line_id: line?.line_id ?? '' }
  const recordings = useQuery({ queryKey: ['takes', scope], enabled: !!line, queryFn: () => takes(scope) })
  const save = useMutation({
    mutationFn: () => api<Project>(path + '/save', { edits, locked, voice, revision: base }),
    onSuccess: async () => {
      const empty = {}
      edit(empty)
      setPending(empty)
      setBase(undefined)
      setSaved(true)
      await initial.refetch()
    },
  })
  const mark = useMutation({
    mutationFn: () => api(path + '/review', { line_id: line?.line_id, marked: !line?.marked }),
    onSuccess: () => plan.refetch(),
  })
  const pin = useMutation({
    mutationFn: (id?: string) => changePin(scope, id),
    onSuccess: () => plan.refetch(),
  })
  const current = jobs.current ?? jobs.last
  const myJob = current && 'slug' in current.request && current.request.slug === slug ? current : undefined
  const finished = myJob?.state === 'done' ? myJob.job_id : null
  useEffect(() => {
    if (finished) {
      void plan.refetch()
      void recordings.refetch()
    }
  }, [finished])
  useEffect(() => {
    if (playing) video.current?.pause()
  }, [playing])
  useEffect(() => {
    const timer = setTimeout(() => setPending(edits), 300)
    return () => clearTimeout(timer)
  }, [edits])
  useEffect(() => {
    if (!dirty) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [dirty])
  useEffect(() => {
    document.getElementById('scene-' + idx)?.scrollIntoView({ block: 'nearest' })
    document
      .getElementById('clip-' + idx + '-' + part)
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
  }, [idx, part])
  const waiting = plan.isFetching || pending !== edits || save.isPending || plan.isPlaceholderData
  const blocked = waiting || !!plan.error || pin.isPending || jobs.busy
  function update(field: 'narration' | 'subtitle', value: string) {
    if (!scene) return
    if (!dirty) setBase(data?.revision)
    setSaved(false)
    save.reset()
    edit({ ...edits, [scene.id]: { ...edits[scene.id], [field]: value } })
  }
  function track(l: Line, i: number, j: number): Track | null {
    return l.asset_id
      ? {
          id: l.asset_id,
          source: 'Bản tạo',
          title: 'Cảnh ' + (i + 1) + ' · Câu ' + (j + 1),
          projectSlug: slug,
        }
      : null
  }
  function jump(i: number, j = 0, play = false) {
    select(i)
    choose(j)
    const target = data?.scenes[i]
    const l = target?.lines[j]
    if (video.current) {
      video.current.pause()
      video.current.currentTime = l?.start ?? target?.start ?? 0
    }
    if (play && l?.asset_id) usePlayback.getState().select(track(l, i, j))
  }
  function next() {
    const pos = rows.findIndex((r) => r.i === idx && r.j === part)
    const found = [...rows.slice(pos + 1), ...rows.slice(0, pos + 1)].find((r) => flagged(r.l))
    if (found) jump(found.i, found.j)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        (e.target as Element)?.closest('textarea,input,select,[contenteditable]')
      )
        return
      if (e.code === 'KeyM' && line && !mark.isPending) mark.mutate()
      if (e.code === 'KeyN') next()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  const back = (
    <button
      className="btn"
      onClick={() => {
        if (!dirty || confirm('Bỏ lời sửa chưa lưu?')) go('du-an')
      }}
    >
      <ArrowLeft />
      Dự án
    </button>
  )
  if (!data || !scene)
    return (
      <section className="surface">
        <PageState
          message={initial.error?.message ?? (initial.isPending ? 'Đang mở dự án…' : 'Dự án chưa có cảnh.')}
          icon={FolderOpen}
        >
          {back}
        </PageState>
      </section>
    )
  const selection = edits[scene.id]
  const voices = library.data?.voices.filter((v) => v.status !== 'retired') ?? []
  const problem = plan.error || save.error || mark.error || pin.error || library.error
  return (
    <>
      <div className="project-bar">
        {back}
        <h2 className="truncate" title={data.title}>
          {data.title}
        </h2>
        <FieldSelect
          aria-label="Giọng dự án"
          title={
            voices.find((v) => v.voice_id === (voice ?? data.voice))?.display_name ?? data.voice ?? undefined
          }
          value={voice ?? data.voice ?? ''}
          onChange={(e) => pick(e.target.value || undefined)}
        >
          <option value="">Chọn giọng trong kho</option>
          {data.voice && !voices.some((v) => v.voice_id === data.voice) && (
            <option value={data.voice}>{data.voice}</option>
          )}
          {voices.map((v) => (
            <option key={v.voice_id} value={v.voice_id} title={v.display_name}>
              {displayVoice(v.display_name)}
            </option>
          ))}
        </FieldSelect>
        <button className="btn" disabled={!dirty || blocked} onClick={() => save.mutate()}>
          <Save />
          {save.isPending ? 'Đang lưu…' : 'Lưu'}
        </button>
        <button
          className="btn-primary"
          disabled={blocked || dirty || !rows.length || !data.voice || !!data.blocked || !!jobs.problem}
          onClick={() =>
            jobs.submit({ kind: 'project', plan_id: data.plan_id, slug, voice: data.voice!, locked })
          }
        >
          <AudioLines />
          {data.counts.resynth ? 'Tạo lại ' + data.counts.resynth + ' câu' : 'Ghép giọng'}
        </button>
      </div>
      <div className="project-status" role="status">
        {problem?.message ||
          jobs.issue ||
          jobs.problem ||
          (jobs.current && myJob && describe(myJob)) ||
          (waiting
            ? 'Đang tính kế hoạch…'
            : dirty
              ? 'Có lời sửa chưa lưu.'
              : saved
                ? 'Đã lưu lời và sao lưu bản trước.'
                : myJob
                  ? describe(myJob)
                  : '')}
        {data.blocked ? ' ' + data.blocked : !data.voice ? ' Chọn giọng để tạo bản đọc.' : ''}
        {jobs.current && myJob && (
          <button className="btn warn" onClick={() => jobs.cancel.mutate(myJob.job_id)}>
            Hủy việc
          </button>
        )}
      </div>
      <div className="project-grid">
        <section className="surface padded" aria-label="Danh sách cảnh">
          <h3 className="item-title mb-3">{data.scenes.length} cảnh</h3>
          {data.scenes.map((s, i) => (
            <button
              id={'scene-' + i}
              key={s.id}
              aria-pressed={idx === i}
              className="scene-row"
              onClick={() => jump(i)}
            >
              <span>{i + 1}</span>
              <span className="truncate" title={displayScript(s.narration) || s.id}>
                {displayScript(s.narration) || s.id}
                <small title={clock(s.start) + ' · ' + s.id}>
                  {clock(s.start)} · {s.id}
                </small>
              </span>
              {s.lines.some(flagged) && <Flag aria-label="Cần nghe" />}
            </button>
          ))}
        </section>
        <section className="surface padded" aria-label="Lời của cảnh">
          {data.video_id && (
            <video
              ref={video}
              controls
              preload="metadata"
              className="w-full max-h-52 mb-4"
              src={'/v1/' + path + '/assets/' + data.video_id}
              onPlay={() => usePlayback.getState().select(null)}
              aria-label="Video đã xuất"
            />
          )}
          <div className="form-grid mb-4">
            <label className="meta min-w-0">
              Chữ hiển thị
              <textarea
                className="field"
                disabled={save.isPending}
                value={selection?.subtitle ?? scene.subtitle}
                onChange={(e) => update('subtitle', e.target.value)}
                placeholder="Phụ đề của cảnh…"
              />
            </label>
            <label className="meta min-w-0">
              Lời đọc · Cảnh {idx + 1}
              <textarea
                className="field"
                disabled={save.isPending}
                value={selection?.narration ?? scene.narration}
                onChange={(e) => update('narration', e.target.value)}
              />
            </label>
          </div>
          <h3 className="item-title">Lời sau chuẩn hóa</h3>
          {scene.lines.map((l, j) => (
            <button
              className="line-row"
              key={l.line_id}
              aria-pressed={l === line}
              onClick={() => jump(idx, j)}
            >
              {displayScript(l.normalized)}
              <small>{joinMeta(labels[l.action], l.reason)}</small>
            </button>
          ))}
        </section>
        <section className="surface padded" aria-label="Thông tin câu">
          {line ? (
            <>
              <div className="flex items-center gap-3">
                <Listen className="icon-btn" track={track(line, idx, part)} label="câu đang chọn" />
                <h3 className="item-title">
                  Câu {scene.lines.indexOf(line) + 1} · {clock(line.start)}
                </h3>
              </div>
              <dl>
                <dt>Tự nhiên</dt>
                <dd>{seconds(line.natural)}</dd>
                <dt>Đã khớp</dt>
                <dd>{seconds(line.fitted)}</dd>
              </dl>
              <small>Lời máy chép</small>
              <p className="my-1">{line.asr || 'Chưa có bản chép.'}</p>
              {(line.needs_review || line.stale || line.flags.length > 0) && (
                <p className="text-(--warning)">
                  {line.stale ? 'Bản ghim thuộc lời cũ. ' : ''}
                  {line.needs_review ? 'Cần nghe lại. ' : ''}
                  {joinMeta(...line.flags)}
                </p>
              )}
              <button
                className="btn"
                title="Đánh dấu cần nghe (M)"
                disabled={mark.isPending}
                aria-pressed={line.marked}
                onClick={() => mark.mutate()}
              >
                <Flag /> {line.marked ? 'Đã đánh dấu' : 'Đánh dấu cần nghe'}
              </button>
              <div className="project-bar mt-4">
                <strong>Bản đọc</strong>
                {line.pinned && (
                  <button className="btn" disabled={pin.isPending} onClick={() => pin.mutate(undefined)}>
                    <Undo2 />
                    Hoàn tác ghim
                  </button>
                )}
              </div>
              <small>
                {line.asset_id
                  ? (line.pinned ? 'Đang ghim' : 'Đang dùng') + (line.take_id ? ' · ' + line.take_id : '')
                  : 'Chưa có bản đọc.'}
              </small>
              {recordings.error && <small>Chưa truy cập được kho bản ghim.</small>}
              {recordings.data?.takes.map((t, n) => (
                <div className="take-row" key={t.take_id}>
                  <Listen
                    className="icon-btn"
                    label={'bản ' + (n + 1)}
                    track={t.assets.wav ? { id: t.assets.wav, source: 'Bản tạo', title: t.voice_id } : null}
                  />
                  <span className="truncate" title={t.voice_id}>
                    {t.voice_id}
                    <small>
                      {seconds(t.duration_sec)}
                      {line.take_id === t.take_id ? ' · Đang dùng' : ''}
                    </small>
                  </span>
                  <button
                    className="icon-btn"
                    title={'Ghim bản ' + (n + 1)}
                    aria-label={'Ghim bản ' + (n + 1)}
                    aria-pressed={line.pinned && line.take_id === t.take_id}
                    disabled={dirty || pin.isPending || !t.assets.wav}
                    onClick={() => pin.mutate(t.take_id)}
                  >
                    <Pin />
                  </button>
                </div>
              ))}
            </>
          ) : (
            <p>Cảnh này chưa có lời.</p>
          )}
        </section>
      </div>
      <div className="project-bar my-3">
        <button className="btn" aria-pressed={!locked} onClick={() => lock(false)}>
          Dựng tự do
        </button>
        <button className="btn" aria-pressed={locked} onClick={() => lock(true)}>
          <LockKeyhole />
          Khóa theo hình
        </button>
        <small className="mr-auto">
          {Object.entries(labels)
            .map(([k, v]) => v + ' ' + (data.counts[k as keyof typeof labels] ?? 0))
            .join(' · ')}
        </small>
        <button className="btn" title="Lỗi tiếp theo (N)" disabled={!errorCount} onClick={next}>
          <SkipForward />
          Lỗi tiếp theo ({errorCount})
        </button>
      </div>
      <section className="surface project-timeline" aria-label="Dòng thời gian">
        {rows.map(({ l, i, j }) => (
          <button
            id={'clip-' + i + '-' + j}
            key={l.line_id}
            aria-pressed={idx === i && line === l}
            title={joinMeta(displayScript(l.text), l.reason)}
            style={{ width: Math.max(96, (l.end - l.start) * 60) }}
            onClick={() => jump(i, j, true)}
            aria-label={joinMeta(
              'Cảnh ' + (i + 1) + ', câu ' + (j + 1) + ', ' + clock(l.start),
              displayScript(l.text),
            )}
          >
            <span>
              {flagged(l) && <Flag />}
              {clock(l.start)}
            </span>
            <span className="truncate">{joinMeta(i + 1 + '.' + (j + 1), displayScript(l.text))}</span>
          </button>
        ))}
      </section>
    </>
  )
}
