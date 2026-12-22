import { useEffect, useRef, useState } from 'react'
import { useQueries } from '@tanstack/react-query'
import { ArrowUp, Paperclip, Square, X } from 'lucide-react'
import { FieldSelect } from '../../../shared/FieldSelect'
import {
  createChat,
  editChat,
  engines,
  modes,
  probe,
  sendMessage,
  upload,
  type Conversation,
  type Message,
  type Settings,
  type Upload,
  type VideoContext,
} from '../api/chat'
import type { Chat } from './useConversation'
import { contextLabel } from './Thread'

interface Draft {
  text: string
  files: Upload[]
  context?: VideoContext
  client_id?: string
}
const blank: Draft = { text: '', files: [] }
export const draftKey = (id: string) => 'viv.chat.draft.' + id
function readDraft(id: string): Draft {
  try {
    return JSON.parse(sessionStorage.getItem(draftKey(id)) ?? 'null') ?? blank
  } catch {
    return blank
  }
}
function persist(id: string, draft: Draft) {
  if (draft === blank) sessionStorage.removeItem(draftKey(id))
  else sessionStorage.setItem(draftKey(id), JSON.stringify(draft))
}

// First sentence, cut between words.
export function shortTitle(text: string) {
  const line = text.replace(/\s+/g, ' ').split(/(?<=[.!?…]) /)[0].replace(/[.…]+$/, '')
  if (line.length <= 60) return line || text.slice(0, 60)
  const cut = line.slice(0, 60)
  return cut.slice(0, cut.lastIndexOf(' ') > 20 ? cut.lastIndexOf(' ') : 60) + '…'
}

export function useDraft(id: string) {
  const [draft, setDraft] = useState(() => readDraft(id))
  const field = useRef<HTMLTextAreaElement>(null)
  const [hint, setHint] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  function save(next: Draft) {
    setDraft(next)
    setHint('')
    setError('')
    persist(id, next)
  }
  function edit(patch: Partial<Draft>) {
    save({ ...draft, client_id: undefined, ...patch })
  }
  function fill(msg: Partial<Message>) {
    if (busy) return
    const files =
      msg.attachments?.map((f) => ({ id: f, filename: f.replace(/^[a-f0-9]{32}-/, ''), size: 0 })) ??
      draft.files
    if (
      msg.client_id &&
      (draft.text || draft.files.length) &&
      !confirm('Thay bản nháp hiện tại bằng tin nhắn này?')
    )
      return
    edit({
      text: msg.client_id ? (msg.text ?? '') : (msg.text ?? '') + draft.text,
      files,
      context: msg.client_id ? msg.context : draft.context,
    })
    field.current?.focus()
  }
  useEffect(() => {
    function attach(e: Event) {
      if (busy) return
      edit({ context: (e as CustomEvent<VideoContext>).detail })
      field.current?.focus()
    }
    window.addEventListener('studio:attach', attach)
    return () => window.removeEventListener('studio:attach', attach)
  })
  return { draft, field, hint, setHint, error, setError, busy, setBusy, edit, save, fill }
}

interface Props {
  chat: Chat
  current?: Conversation
  editor: ReturnType<typeof useDraft>
  update: (conv: Conversation) => void
}
export function MessageInput({ chat, current, editor, update }: Props) {
  const { draft, field, hint, setHint, error, setError, busy, setBusy, edit, save } = editor
  const [defaults, setDefaults] = useState<Settings>({ engine: 'claude', model: null, mode: 'auto' })
  const settings = current ?? defaults
  const [drag, setDrag] = useState(false)
  const empty = !draft.text.trim() && !draft.files.length
  const checks = useQueries({
    queries: engines.map(({ id }) => ({
      queryKey: ['studio-chat', 'engine', id],
      queryFn: () => probe(id),
      staleTime: 60000,
      retry: false,
    })),
  })
  const options = engines.map((engine, i) => {
    const { data, refetch, isFetching } = checks[i]
    const status = data?.installed === false ? 'Chưa cài' : data?.signed_in === false ? 'Chưa đăng nhập' : ''
    return { ...engine, status, data, refetch, isFetching }
  })
  const selected = options.find((e) => e.id === settings.engine) ?? options[0]
  const automatic = selected.id === 'antigravity'
  const available = selected.id === 'claude' ? ['opus', 'sonnet', 'haiku'] : (selected.data?.models ?? [])
  const models =
    settings.model && !available.includes(settings.model) ? [settings.model, ...available] : available
  function choose(id: string) {
    const next = options.find((o) => o.id === id)!
    const history = current && chat.events.length ? ' Trợ lý mới sẽ nhận tối đa 20 tin gần nhất.' : ''
    if (next.warning && !confirm(next.warning + history + ' Dùng ' + next.label + ' cho hội thoại này?')) return
    void change({
      engine: id,
      model: null,
      mode: id === 'antigravity' ? 'auto' : settings.mode,
      confirm_limited_permissions: !!next.warning,
    })
  }
  const composing = useRef(false)
  async function change(patch: Partial<Settings>) {
    if (!current) {
      setDefaults({ ...defaults, ...patch })
      return
    }
    setBusy(true)
    setError('')
    try {
      update(await editChat(current.id, patch))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  // The empty workspace gets a server ID only on first send or upload.
  async function submit(files?: File[]) {
    if (busy || (!files && selected.status)) return
    if (!files && empty) {
      setHint('Nhập tin nhắn hoặc đính kèm tệp.')
      field.current?.focus()
      return
    }
    if (files && draft.files.length + files.length > 32) {
      setError('Mỗi tin nhắn có thể đính kèm tối đa 32 tệp.')
      return
    }
    setBusy(true)
    setError('')
    let next = draft
    let conv = current
    try {
      conv ??= await createChat(defaults)
      if (files) {
        for (const f of files) {
          const file = await upload(conv.id, f)
          next = { ...next, client_id: undefined, files: [...next.files, file] }
          save(next)
        }
      } else {
        const client_id = draft.client_id ?? crypto.randomUUID()
        next = { ...draft, client_id }
        save(next)
        if (!current) persist(conv.id, next)
        const msg = {
          client_id,
          text: draft.text,
          attachments: draft.files.map((f) => f.id),
          context: draft.context,
        }
        if (current) await chat.send(msg)
        else await sendMessage(conv.id, msg)
        next = blank
        save(next)
        if (!chat.events.length && conv.title === 'Trò chuyện mới') {
          const title = shortTitle(msg.text.trim() || draft.files[0].filename)
          editChat(conv.id, { title })
            .then(update)
            .catch(() => setError('Đã gửi tin nhưng chưa đặt được tên hội thoại.'))
        }
      }
    } catch (e) {
      const reason = (e as Error).message
      setError(reason)
      if (conv && !current) sessionStorage.setItem('viv.chat.error.' + conv.id, reason)
    } finally {
      if (conv && !current) {
        persist(conv.id, next)
        sessionStorage.removeItem(draftKey(''))
        update(conv)
      }
      setBusy(false)
    }
  }
  useEffect(() => {
    const key = 'viv.chat.error.' + chat.id
    const saved = sessionStorage.getItem(key)
    if (saved) {
      setError(saved)
      sessionStorage.removeItem(key)
    }
  }, [chat.id, setError])
  async function stop() {
    setError('')
    try {
      await chat.stop()
    } catch (e) {
      setError((e as Error).message)
    }
  }
  function add(files: FileList) {
    if (files.length) void submit(Array.from(files))
  }
  return (
    <div className="chat-compose">
      {selected.status ? (
        <p className="meta warn" role="status">
          {selected.status} {selected.label}.{' '}
          {selected.data?.installed && (
            <>
              Chạy <code>{selected.login}</code>.{' '}
            </>
          )}
          <button className="btn" disabled={selected.isFetching} onClick={() => selected.refetch()}>
            Kiểm tra lại
          </button>
        </p>
      ) : selected.warning ? (
        <p className="meta warn" role="status">
          {selected.warning}
        </p>
      ) : null}
      {chat.offline && (
        <p role="alert" className="warn">
          Mất kết nối. Đang thử kết nối lại… <button onClick={() => location.reload()}>Tải lại trang</button>
        </p>
      )}
      {error && (
        <p role="alert" className="warn">
          {error}
        </p>
      )}
      {hint && (
        <p role="status" className="meta">
          {hint}
        </p>
      )}
      <div
        className="chat-box"
        data-drag={drag}
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={(e) => {
          if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setDrag(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          add(e.dataTransfer.files)
        }}
      >
        <div className="chip-group">
          {draft.context && (
            <button className="chip" disabled={busy} onClick={() => edit({ context: undefined })}>
              {contextLabel(draft.context)}
              <X aria-label="Gỡ mốc" />
            </button>
          )}
          {draft.files.map((f) => (
            <button
              key={f.id}
              className="chip"
              title={'Gỡ ' + f.filename}
              disabled={busy}
              onClick={() => edit({ files: draft.files.filter((x) => x.id !== f.id) })}
            >
              <span>{f.filename}</span>
              <X aria-label="Gỡ tệp" />
            </button>
          ))}
        </div>
        <textarea
          ref={field}
          id="chat-input"
          rows={2}
          name="message"
          autoComplete="off"
          aria-label="Tin nhắn"
          placeholder="Nhắn ý tưởng, dán link hoặc thả tệp…"
          maxLength={200000}
          value={draft.text}
          readOnly={busy}
          onChange={(e) => edit({ text: e.target.value })}
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={() => {
            composing.current = false
          }}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing &&
              !composing.current &&
              e.keyCode !== 229
            ) {
              e.preventDefault()
              if (!e.repeat) void submit()
            }
          }}
          onPaste={(e) => {
            if (e.clipboardData.files.length) {
              e.preventDefault()
              add(e.clipboardData.files)
            }
          }}
        />
        <div className="chat-controls">
          <label className="file-picker" title="Đính kèm tệp">
            <span className="icon-btn">
              <Paperclip aria-hidden />
            </span>
            <input
              type="file"
              aria-label="Đính kèm tệp"
              multiple
              disabled={busy}
              accept=".mp4,.mov,.webm,.mp3,.wav,.m4a,.png,.jpg,.webp,.srt,.txt,.md,.pdf,.docx"
              onChange={(e) => {
                if (e.target.files) add(e.target.files)
                e.target.value = ''
              }}
            />
          </label>
          <div className="chat-settings">
            <FieldSelect
              aria-label="Trợ lý"
              title={selected.label}
              disabled={chat.running || chat.building || busy}
              value={settings.engine}
              onChange={(e) => choose(e.target.value)}
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                  {o.status && ' · ' + o.status}
                </option>
              ))}
            </FieldSelect>
            <FieldSelect
              aria-label="Mô hình"
              title={settings.model ?? 'Mặc định'}
              disabled={chat.running || chat.building || busy || !!selected.status || !models.length}
              value={settings.model ?? ''}
              onChange={(e) => change({ model: e.target.value || null })}
            >
              <option value="">Mặc định</option>
              {models.map((m) => (
                <option key={m} value={m}>
                  {selected.id === 'claude' ? m[0].toUpperCase() + m.slice(1) : m}
                </option>
              ))}
            </FieldSelect>
            <FieldSelect
              aria-label="Quyền"
              disabled={chat.running || chat.building || busy || automatic}
              value={settings.mode}
              onChange={(e) => change({ mode: e.target.value as Settings['mode'] })}
            >
              {Object.entries(modes)
                .filter(([v]) => !automatic || v === 'auto')
                .map(([v, label]) => (
                  <option key={v} value={v}>
                    {label}
                  </option>
                ))}
            </FieldSelect>
          </div>
          <div className="ml-auto flex gap-2">
            {(chat.running || chat.building) && (
              <button className="btn" onClick={stop}>
                <Square aria-hidden />
                Dừng
              </button>
            )}
            {(!chat.running || !empty) && (
              <button
                className="btn-primary"
                aria-disabled={empty}
                disabled={busy || !!selected.status}
                onClick={() => submit()}
              >
                <ArrowUp aria-hidden />
                {chat.running ? 'Xếp hàng' : 'Gửi'}
              </button>
            )}
          </div>
        </div>
      </div>
      {busy && (
        <p className="meta" role="status">
          Đang xử lý…
        </p>
      )}
    </div>
  )
}
