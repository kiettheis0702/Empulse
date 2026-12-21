import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Download, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { api, type Voice } from '../api'
import { useRoute } from '../app'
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
    <option key={v.voice_id} value={v.voice_id}>
      {v.display_name}
    </option>
  ))
}
function Problem({ error }: { error: Error | null }) {
  return (
    error && (
      <p className="warn" role="alert">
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
  const [choice, choose] = useState('')
  const voice = choice || voices.find((v) => v.status !== 'retired')?.voice_id || ''
  const trial = useMutation({ mutationFn: () => preview(voice, text, project) })
  return (
    <form
      autoComplete="off"
      onChange={() => trial.reset()}
      onSubmit={(e) => {
        e.preventDefault()
        trial.mutate()
      }}
    >
      <h2>Thử câu</h2>
      <label>
        Giọng đọc
        <select name="voice" disabled={!voices.length} value={voice} onChange={(e) => choose(e.target.value)}>
          {!voice && <option value="">Chưa có giọng đọc</option>}
          <VoiceOptions voices={voices} />
        </select>
      </label>
      <label>
        Mã dự án (tùy chọn)
        <input
          name="project"
          placeholder="Ví dụ, hinh-hoc"
          value={project}
          onChange={(e) => setProject(e.target.value)}
        />
      </label>
      <label>
        Lời cần thử
        <textarea
          name="text"
          rows={3}
          placeholder="Thể tích bằng B x H."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <button className="tool" disabled={!text.trim() || !voice || trial.isPending}>
        {trial.isPending ? 'Đang chuẩn hóa…' : 'Xem lời chuẩn hóa'}
      </button>
      <Problem error={trial.error} />
      {trial.data && (
        <div className="diff" role="status">
          <small>Lời đã chuẩn hóa</small>
          <p className="accent text-base">{trial.data.normalized || 'Không có lời để đọc.'}</p>
          {!!trial.data.applied.length && <strong className="block mt-4">Quy tắc đã áp dụng</strong>}
          <ul>
            {trial.data.applied.map((m, i) => {
              const rule = entries.find((e) => e.id === m.entry_id)
              return (
                <li key={i}>
                  <div className="row">
                    {m.before}
                    <ArrowRight aria-hidden />
                    {m.after}
                  </div>
                  <small>{rule ? rule.pattern + ' · ' + scopeLabel(rule.scope, voices) : m.entry_id}</small>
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
  const valid = Boolean(draft.pattern.trim() && draft.replacement.trim() && (kind === 'global' || target))
  return (
    <form
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault()
        submit(draft)
      }}
    >
      <h2>{draft.id ? 'Sửa mục từ' : 'Thêm mục từ'}</h2>
      <fieldset disabled={busy} className="grid gap-3 min-w-0">
        <label>
          Từ hoặc cụm từ
          <input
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
            type="checkbox"
            checked={draft.regex}
            onChange={(e) => edit({ regex: e.target.checked })}
          />
          Dùng biểu thức chính quy
        </label>
        <label>
          Đọc thành
          <input
            required
            name="replacement"
            maxLength={512}
            value={draft.replacement}
            onChange={(e) => edit({ replacement: e.target.value })}
          />
        </label>
        <label>
          Phạm vi
          <select
            name="kind"
            value={kind}
            onChange={(e) => {
              const k = e.target.value
              edit({
                scope: k === 'global' ? k : k + ':' + (k === 'project' ? project : voices[0]?.voice_id || ''),
              })
            }}
          >
            {options(scopes)}
          </select>
        </label>
        {kind === 'voice' && (
          <label>
            Giọng áp dụng
            <select
              name="scope"
              required
              value={target}
              onChange={(e) => edit({ scope: 'voice:' + e.target.value })}
            >
              {!voices.some((v) => v.voice_id === target) && (
                <option value={target}>{target || 'Chọn giọng'}</option>
              )}
              <VoiceOptions voices={voices} />
            </select>
          </label>
        )}
        {kind === 'project' && (
          <label>
            Mã dự án áp dụng
            <input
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
        <div className="grid sm:grid-cols-2 gap-3">
          <label>
            Ngôn ngữ
            <select
              name="lang"
              value={draft.lang}
              onChange={(e) => edit({ lang: e.target.value as Draft['lang'] })}
            >
              {options(languages)}
            </select>
          </label>
          <label>
            Ngữ cảnh
            <select
              name="context"
              value={draft.context}
              onChange={(e) => edit({ context: e.target.value as Draft['context'] })}
            >
              {options(contexts)}
            </select>
          </label>
        </div>
        {draft.lang !== 'any' && (
          <small>
            Đánh dấu phần tiếng Anh bằng &lt;en&gt;…&lt;/en&gt;. Phần còn lại dùng quy tắc tiếng Việt.
          </small>
        )}
        <label>
          Ghi chú
          <input
            name="note"
            maxLength={1000}
            value={draft.note}
            onChange={(e) => edit({ note: e.target.value })}
          />
        </label>
        <div className="diff grid gap-2">
          <label>
            Dự án cần kiểm tra
            <input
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
            className="tool"
            disabled={!valid || !project.trim() || check.isPending}
            onClick={() => check.mutate()}
          >
            {check.isPending ? 'Đang kiểm tra…' : 'Xem tác động'}
          </button>
          <Problem error={check.error} />
          {check.data && (
            <div role="status">
              <strong>
                {check.data.affected.length} / {check.data.total} câu thay đổi
              </strong>
              <ol>
                {check.data.affected.map((line) => (
                  <li key={line.index}>
                    <small>
                      Cảnh {line.scene_id} · Câu {line.index + 1}
                    </small>
                    <p>Trước · {line.before}</p>
                    <p className="accent">Sau · {line.after}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        <Problem error={error} />
        <div className="row justify-end">
          <button type="button" className="px-3" onClick={close}>
            Hủy
          </button>
          <button className="primary" disabled={!valid || busy}>
            {busy ? 'Đang lưu…' : 'Lưu mục từ'}
          </button>
        </div>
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
  const voices = library.data?.voices || []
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
  return (
    <main className="page lexicon" aria-label="Phát âm">
      <div className="row mb-6">
        <h1>Phát âm</h1>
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
        <button className="px-2" disabled={busy || !!draft} onClick={() => file.current?.click()}>
          <Upload aria-hidden />
          Nhập
        </button>
        <a className="px-2" href="/v1/lexicon/export" download="lexicon.json">
          <Download aria-hidden />
          Xuất
        </a>
      </div>
      <Problem error={library.error} />
      <div className="columns">
        <section className="min-w-0">
          <div className="row mb-4">
            <h2 className="mr-auto">
              Từ điển {dictionary.data && <span className="accent">{rows.length}</span>}
            </h2>
            <select aria-label="Lọc phạm vi" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Mọi phạm vi</option>
              {options(scopes)}
            </select>
            <button
              className="primary"
              disabled={busy || !!draft || !dictionary.data}
              onClick={() => open(empty)}
            >
              <Plus aria-hidden />
              Thêm mục từ
            </button>
          </div>
          {dictionary.isPending && <p role="status">Đang tải từ điển…</p>}
          <Problem error={dictionary.error} />
          {dictionary.error && <button onClick={() => dictionary.refetch()}>Thử lại</button>}
          {!draft && <Problem error={change.error} />}
          {dictionary.data && !rows.length && (
            <p className="notice py-6">
              {filter
                ? 'Không có mục từ thuộc phạm vi này.'
                : 'Chưa có mục từ. Thêm cách đọc riêng cho tên, thuật ngữ hoặc công thức.'}
            </p>
          )}
          {!!rows.length && (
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
                    <tr key={entry.id} aria-selected={draft?.id === entry.id}>
                      <td>
                        <strong>{entry.pattern}</strong>
                        <small>
                          {entry.regex ? 'Biểu thức · ' : ''}
                          {languages[entry.lang]}
                        </small>
                      </td>
                      <td className="accent">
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
                          aria-label={'Sửa ' + entry.pattern}
                          onClick={() => open(entry)}
                        >
                          <Pencil aria-hidden />
                        </button>
                        <button
                          disabled={busy || !!draft}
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
    </main>
  )
}
