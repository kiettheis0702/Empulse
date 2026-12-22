import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { createChat, deleteChat, editChat, type Conversation } from '../../api/chat'
import { draftKey } from './MessageInput'

interface Props {
  items: Conversation[]
  selected: string
  running: boolean
  select: (id: string) => void
  update: (row: Conversation) => void
  remove: (id: string) => void
}
export function ConversationList({ items, selected, running, select, update, remove }: Props) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function run(action: () => Promise<void>) {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  function create() {
    run(async () => {
      const row = await createChat({ engine: 'claude', model: null, mode: 'auto' })
      update(row)
      select(row.id)
    })
  }
  function rename(row: Conversation) {
    const title = prompt('Tên hội thoại', row.title)?.trim()
    if (!title || title === row.title) return
    if (title.length > 200) {
      setError('Tên hội thoại dài tối đa 200 ký tự.')
      return
    }
    run(async () => update(await editChat(row.id, { title })))
  }
  function discard(row: Conversation) {
    if (!confirm('Xóa hội thoại “' + row.title + '” và tất cả tin nhắn?')) return
    run(async () => {
      await deleteChat(row.id)
      sessionStorage.removeItem(draftKey(row.id))
      remove(row.id)
    })
  }
  return (
    <div className="chat-list">
      <button className="btn" onClick={create} disabled={busy}>
        <Plus aria-hidden />
        Video mới
      </button>
      {error && (
        <p className="warn" role="alert">
          {error}
        </p>
      )}
      <h2 className="meta">Hội thoại</h2>
      {!items.length && <p className="meta">Tin nhắn đầu tiên sẽ bắt đầu hội thoại.</p>}
      {items.map((row) => {
        const active = row.id === selected
        const working = active ? running : row.status === 'running'
        return (
          <div key={row.id} className="chat-row" data-selected={active}>
            <button
              aria-current={active ? 'true' : undefined}
              onClick={() => select(row.id)}
              title={row.title}
            >
              <span>{row.title}</span>
              {working ? (
                <small className="accent">Đang làm</small>
              ) : (
                row.status === 'interrupted' && <small>Bị ngắt</small>
              )}
            </button>
            {active && (
              <>
                <button
                  className="icon-btn"
                  aria-label="Đổi tên hội thoại"
                  title="Đổi tên hội thoại"
                  disabled={busy || working}
                  onClick={() => rename(row)}
                >
                  <Pencil aria-hidden />
                </button>
                <button
                  className="icon-btn warn"
                  aria-label="Xóa hội thoại"
                  title="Xóa hội thoại"
                  disabled={busy || working}
                  onClick={() => discard(row)}
                >
                  <Trash2 aria-hidden />
                </button>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}
