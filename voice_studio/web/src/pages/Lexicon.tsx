import { displayScript, displayVoice, joinMeta } from '../display'
import { FieldSelect } from '../FieldSelect'
import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, BookOpen, CircleAlert, Download, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { api, rankVoices, type Voice } from '../api'
import { savedVoice, useRoute } from '../app'
import {
  contexts,
  languages,
  list,
  impact,
  preview,
  save,
  restore,
  remove,
  type Draft,
  type Entry,
} from '../api/lexicon'
import './Lexicon.css'

const empty: Draft = {
  pattern: '',
  replacement: '',
  regex: false,
  scope: 'global',
  lang: 'any',
  context: 'any',
  note: '',
}
const scopes = { global: 'Chung', project: 'Dự án', voice: 'Giọng' }
function scopeLabel(scope: string, voices: Voice[]) {
  const [kind, id] = scope.split(':')
  if (kind === 'project') return 'Dự án ' + id
  if (kind === 'voice') return 'Giọng ' + (voices.find((v) => v.voice_id === id)?.display_name || id)
  return 'Chung'
}
function options(values: Record<string, string>) {
  return Object.entries(values).map(([id, label]) => (
    <option key={id} value={id}>
      {label}
    </option>
  ))
}
function VoiceOptions({ voices }: { voices: Voice[] }) {
  return voices.map((v) => (
    <option key={v.voice_id} value={v.voice_id} title={v.display_name}>
      {displayVoice(v.display_name)}
    </option>
  ))
}
function Problem({ error }: { error: Error | null }) {
  return (
    error && (
      <p className="warn" role="alert">
        <CircleAlert aria-hidden className="inline text-(--faint) mr-2" />
        {error.message}
      </p>
    )
  )
}

function Trial({
  voices,
  entries,
  project,
  setProject,
}: {
  voices: Voice[]
  entries: Entry[]
  project: string
  setProject: (p: string) => void
}) {
  const [text, setText] = useState('')
  const [choice, choose] = useState(savedVoice)
  const selected = voices.find((v) => v.voice_id === choice) ?? voices.find((v) => v.status !== 'retired')
  const voice = selected?.voice_id ?? ''
  const trial = useMutation({ mutationFn: () => preview(voice, text, project) })
  return (
    <form
      className="surface padded form-grid single"
      autoComplete="off"
      onChange={() => trial.reset()}
      onSubmit={(e) => {
        e.preventDefault()
        trial.mutate()
      }}
    >
      <h3 className="item-title">Thử câu</h3>
      <label>
        Giọng đọc
        <FieldSelect
          title={selected?.display_name}
          name="voice"
          disabled={!voices.length}
          value={voice}
          onChange={(e) => choose(e.target.value)}
        >
          {!voice && <option value="">Chưa có giọng đọc</option>}
          <VoiceOptions voices={voices} />
        </FieldSelect>
      </label>
      <label>
        Mã dự án (tùy chọn)
        <input
          className="field"
          name="project"
          placeholder="Ví dụ, hinh-hoc"
          value={project}
          onChange={(e) => setProject(e.target.value)}
        />
      </label>
      <label>
        Lời cần thử
        <textarea
          className="field"
          name="text"
          rows={3}
          placeholder="Thể tích bằng B x H."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <button className="btn" disabled={!text.trim() || !voice || trial.isPending}>
        {trial.isPending ? 'Đang chuẩn hóa…' : 'Xem lời chuẩn hóa'}
      </button>
      <Problem error={trial.error} />
      {trial.data && (
        <div className="diff" role="status">
          <small>Lời đã chuẩn hóa</small>
          <p className="item-title">{displayScript(trial.data.normalized) || 'Không có lời để đọc.'}</p>
          {!!trial.data.applied.length && <strong className="block mt-4">Quy tắc đã áp dụng</strong>}
          <ul>
            {trial.data.applied.map((m, i) => {
              const rule = entries.find((e) => e.id === m.entry_id)
              return (
                <li key={i}>
                  <div className="row">
                    {displayScript(m.before)}
                    <ArrowRight aria-hidden />
                    {displayScript(m.after)}
                  </div>
                  <small>
                    {rule ? rule.pattern + ' · ' + scopeLabel(rule.scope, voices) : m.entry_id}
                  </small>
                </li>
              )
            })}
          </ul>
          {!trial.data.applied.length && <small>Không có mục từ nào khớp.</small>}
        </div>
      )}
    </form>
  )
}

function Editor({
  initial,
  voices,
  project,
  setProject,
  close,
  submit,
  busy,
  error,
}: {
  initial: Draft
  voices: Voice[]
  project: string
  setProject: (p: string) => void
  close: () => void
  submit: (d: Draft) => void
  busy: boolean
  error: Error | null
}) {
  const [draft, setDraft] = useState(initial)
  const [kind, target] = draft.scope.split(':')
  const check = useMutation({ mutationFn: () => impact(project, draft) })
  const edit = (patch: Partial<Draft>) => {
    check.reset()
    setDraft({ ...draft, ...patch })
  }
  const [hint, setHint] = useState(false)
  const valid = Boolean(
    draft.pattern.trim() && draft.replacement.trim() && (kind === 'global' || target),
  )
  return (
    <form
      className="surface padded form-grid single"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) {
          setHint(true)
          const field = !draft.pattern.trim()
            ? 'pattern'
            : !draft.replacement.trim()
              ? 'replacement'
              : 'scope'
          e.currentTarget.querySelector<HTMLElement>('[name="' + field + '"]')?.focus()
          return
        }
        submit(draft)
      }}
    >
      <h3 className="item-title">{draft.id ? 'Sửa mục từ' : 'Thêm mục từ'}</h3>
      <fieldset
        onInvalid={() => setHint(true)}
        onChange={() => setHint(false)}
        disabled={busy}
        className="form-grid"
      >
        <label>
          Từ hoặc cụm từ
          <input
            className="field"
            autoFocus
            required
            name="pattern"
            maxLength={256}
            value={draft.pattern}
            onChange={(e) => edit({ pattern: e.target.value })}
          />
        </label>
        <label className="row">
          <input
            name="regex"
            className="form-check"
            type="checkbox"
            checked={draft.regex}
            onChange={(e) => edit({ regex: e.target.checked })}
          />
          <span>Dùng biểu thức chính quy</span>
        </label>
        <label>
          Đọc thành
          <input
            className="field"
            required
            name="replacement"
            maxLength={512}
            value={draft.replacement}
            onChange={(e) => edit({ replacement: e.target.value })}
          />
        </label>
        <label>
          Phạm vi
          <FieldSelect
            name="kind"
            value={kind}
            onChange={(e) => {
              const k = e.target.value
              edit({
                scope:
                  k === 'global' ? k : k + ':' + (k === 'project' ? project : voices[0]?.voice_id || ''),
              })
            }}
          >
            {options(scopes)}
          </FieldSelect>
        </label>
        {kind === 'voice' && (
          <label>
            Giọng áp dụng
            <FieldSelect
              title={voices.find((v) => v.voice_id === target)?.display_name || target}
              name="scope"
              required
              value={target}
              onChange={(e) => edit({ scope: 'voice:' + e.target.value })}
            >
              {!voices.some((v) => v.voice_id === target) && (
                <option value={target}>{target || 'Chọn giọng'}</option>
              )}
              <VoiceOptions voices={voices} />
            </FieldSelect>
          </label>
        )}
        {kind === 'project' && (
          <label>
            Mã dự án áp dụng
            <input
              className="field"
              required
              name="scope"
              value={target}
              onChange={(e) => {
                setProject(e.target.value)
                edit({ scope: 'project:' + e.target.value })
              }}
            />
          </label>
        )}
        <div className="form-grid col-span-full">
          <label>
            Ngôn ngữ
            <FieldSelect
              name="lang"
              value={draft.lang}
              onChange={(e) => edit({ lang: e.target.value as Draft['lang'] })}
            >
              {options(languages)}
            </FieldSelect>
          </label>
          <label>
            Ngữ cảnh
            <FieldSelect
              name="context"
              value={draft.context}
              onChange={(e) => edit({ context: e.target.value as Draft['context'] })}
            >
              {options(contexts)}
            </FieldSelect>
          </label>
        </div>
        {draft.lang !== 'any' && (
          <small>
            Đánh dấu phần tiếng Anh bằng &lt;en&gt;…&lt;/en&gt;. Phần còn lại dùng quy tắc tiếng Việt.
          </small>
        )}
        <label className="col-span-full">
          Ghi chú
          <input
            className="field"
            name="note"
            maxLength={1000}
            value={draft.note}
            onChange={(e) => edit({ note: e.target.value })}
          />
        </label>
        <div className="diff form-grid single col-span-full lg:grid-cols-[minmax(0,1fr)_auto] items-end">
          <label>
            Dự án cần kiểm tra
            <input
              className="field"
              name="impact"
              placeholder="Nhập mã dự án"
              value={project}
              onChange={(e) => {
                check.reset()
                setProject(e.target.value)
              }}
            />
          </label>
          <button
            type="button"
            className="btn"
            disabled={!valid || !project.trim() || check.isPending}
            onClick={() => check.mutate()}
          >
            {check.isPending ? 'Đang kiểm tra…' : 'Xem tác động'}
          </button>
          <Problem error={check.error} />
          {check.data && (
            <div role="status" className="col-span-full">
              <strong>
                {check.data.affected.length} / {check.data.total} câu thay đổi
              </strong>
              <ol>
                {check.data.affected.map((line) => (
                  <li key={line.index}>
                    <small>
                      Cảnh {line.scene_id} · Câu {line.index + 1}
                    </small>
                    <p>{joinMeta('Trước', displayScript(line.before))}</p>
                    <p className="accent">{joinMeta('Sau', displayScript(line.after))}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        <Problem error={error} />
        <div className="row justify-end col-span-full">
          <button type="button" className="btn" onClick={close}>
            Hủy
          </button>
          <button className="btn-primary" disabled={busy} aria-disabled={!valid}>
            {busy ? 'Đang lưu…' : 'Lưu mục từ'}
          </button>
        </div>
        {hint && (
          <p className="meta col-span-full" role="status">
            Điền từ, cách đọc và phạm vi áp dụng.
          </p>
        )}
      </fieldset>
    </form>
  )
}

export default function LexiconPage() {
  const { params } = useRoute()
  const [project, setProject] = useState(params.get('project') || '')
  const [filter, setFilter] = useState('')
  const [draft, setDraft] = useState<Draft | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const client = useQueryClient()
  const dictionary = useQuery({ queryKey: ['lexicon'], queryFn: list })
  const library = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
  })
  const voices = rankVoices(library.data?.voices ?? [])
  const entries = dictionary.data?.entries || []
  const rows = entries.filter((e) => !filter || e.scope.split(':')[0] === filter)
  const change = useMutation({
    mutationFn: async (action: () => Promise<unknown>) => {
      await action()
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['lexicon'] })
      setDraft(null)
    },
  })
  function open(entry: Draft | null) {
    change.reset()
    if (entry?.scope.startsWith('project:')) setProject(entry.scope.slice(8))
    setDraft(entry)
  }
  const busy = change.isPending
  const add = !draft && (
    <button className="btn-primary" disabled={busy || !dictionary.data} onClick={() => open(empty)}>
      <Plus aria-hidden />
      Thêm mục từ
    </button>
  )
  const loadError = dictionary.error || library.error
  return (
    <main className="page lexicon" aria-label="Phát âm">
      <div className="max-w-[1200px] grid gap-6 wrap-anywhere">
        <div className="row">
          <h2 className="mr-auto">Phát âm</h2>
          <input
            type="file"
            hidden
            accept=".json"
            ref={file}
            onChange={(e) => {
              const selected = e.target.files?.[0]
              e.target.value = ''
              if (selected && confirm('Thay toàn bộ từ điển bằng tệp đã chọn?'))
                change.mutate(() => restore(selected))
            }}
          />
          <button className="btn" disabled={busy || !!draft} onClick={() => file.current?.click()}>
            <Upload aria-hidden />
            Nhập
          </button>
          <a className="btn" href="/v1/lexicon/export" download="lexicon.json">
            <Download aria-hidden />
            Xuất
          </a>
        </div>
        {loadError && (
          <div role="alert" className="surface padded flex flex-wrap items-center gap-3">
            <CircleAlert aria-hidden className="text-(--faint)" />
            <p className="warn">{loadError.message}</p>
            <button
              className="btn"
              onClick={() => {
                if (dictionary.error) dictionary.refetch()
                if (library.error) library.refetch()
              }}
            >
              Thử lại
            </button>
          </div>
        )}
        <div className="columns">
          <section className="surface padded">
            <div className="row mb-4">
              <h3 className="mr-auto item-title">
                Từ điển {dictionary.data && <span className="meta ml-1">{rows.length}</span>}
              </h3>
              <FieldSelect
                className="large"
                aria-label="Lọc phạm vi"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">Mọi phạm vi</option>
                {options(scopes)}
              </FieldSelect>
              {!!rows.length && add}
            </div>
            {dictionary.isPending && (
              <p role="status" className="meta flex items-center gap-3">
                <BookOpen aria-hidden className="text-(--faint)" />
                Đang tải từ điển…
              </p>
            )}
            {!draft && <Problem error={change.error} />}
            {dictionary.data && !rows.length && (
              <div className="page-state">
                <BookOpen aria-hidden className="text-(--faint)" />
                <p className="notice">
                  {filter
                    ? 'Không có mục từ thuộc phạm vi này.'
                    : 'Chưa có mục từ. Thêm cách đọc riêng cho tên, thuật ngữ hoặc công thức.'}
                </p>
                {add}
              </div>
            )}
            {!!rows.length && (
              <div className="overflow-x-auto">
                <table aria-label="Từ điển">
                  <thead>
                    <tr>
                      <th>Mẫu</th>
                      <th>Đọc thành</th>
                      <th>Phạm vi</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((entry) => {
                      const [kind, target] = entry.scope.split(':') as [keyof typeof scopes, string]
                      return (
                        <tr className="row" key={entry.id} aria-selected={draft?.id === entry.id}>
                          <td>
                            <strong>{entry.pattern}</strong>
                            <small>
                              {entry.regex ? 'Biểu thức · ' : ''}
                              {languages[entry.lang]}
                            </small>
                          </td>
                          <td>
                            {entry.replacement}
                            <small>{contexts[entry.context]}</small>
                          </td>
                          <td>
                            {scopes[kind]}
                            <small>
                              {kind === 'voice'
                                ? voices.find((v) => v.voice_id === target)?.display_name || target
                                : target}
                            </small>
                          </td>
                          <td>
                            <button
                              disabled={busy || !!draft}
                              className="icon-btn reveal"
                              title={'Sửa ' + entry.pattern}
                              aria-label={'Sửa ' + entry.pattern}
                              onClick={() => open(entry)}
                            >
                              <Pencil aria-hidden />
                            </button>
                            <button
                              disabled={busy || !!draft}
                              className="icon-btn reveal warn"
                              title={'Xóa ' + entry.pattern}
                              aria-label={'Xóa ' + entry.pattern}
                              onClick={() => {
                                if (confirm('Xóa mục từ “' + entry.pattern + '”?'))
                                  change.mutate(() => remove(entry))
                              }}
                            >
                              <Trash2 aria-hidden />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          {draft ? (
            <Editor
              initial={draft}
              project={project}
              setProject={setProject}
              voices={voices}
              busy={busy}
              error={change.error}
              close={() => open(null)}
              submit={(entry) => change.mutate(() => save(entry))}
            />
          ) : (
            <Trial
              key={dictionary.dataUpdatedAt}
              entries={entries}
              voices={voices}
              project={project}
              setProject={setProject}
            />
          )}
        </div>
      </div>
    </main>
  )
}
