import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { PanelLeft, PanelRight, Video, X } from 'lucide-react'
import { go, replaceRoute, useRoute } from '../../shell/route'
import { PageState } from '../../shell/PageState'
import { conversations, type Conversation } from './api/chat'
import { ConversationList } from './chat/ConversationList'
import { Thread } from './chat/Thread'
import { MessageInput, useDraft } from './chat/MessageInput'
import { useConversation } from './chat/useConversation'
import { conversationsKey as key, last } from './drafts'
import './Chat.css'

export { attachContext, useConversation } from './chat/useConversation'

function Drawer({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog className="chat-drawer" ref={ref} aria-label={title} onCancel={close}>
      <div className="flex justify-between items-center p-3">
        <strong>{title}</strong>
        <button className="icon-btn" title="Đóng" aria-label="Đóng" onClick={close}>
          <X aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  )
}

function Workspace({
  current,
  items,
  compose,
}: {
  current?: Conversation
  items: Conversation[]
  compose: boolean
}) {
  const id = current?.id ?? ''
  const client = useQueryClient()
  const chat = useConversation(id)
  const editor = useDraft(id)
  const [wide, setWide] = useState(() => matchMedia('(min-width: 1100px)').matches)
  useEffect(() => {
    const media = matchMedia('(min-width: 1100px)')
    const changed = () => setWide(media.matches)
    media.addEventListener('change', changed)
    return () => media.removeEventListener('change', changed)
  }, [])
  const [drawer, setDrawer] = useState<'list' | 'stage' | null>(null)
  useEffect(() => {
    if (id) sessionStorage.setItem(last, id)
    if (id && compose) {
      const input = editor.field.current
      input?.focus()
      input?.setSelectionRange(input.value.length, input.value.length)
      replaceRoute('tro-chuyen', new URLSearchParams({ id }))
    }
  }, [id, compose, editor.field])
  useEffect(() => {
    if (chat.events.at(-1)?.type === 'turn_end') client.invalidateQueries({ queryKey: key })
  }, [client, chat.running, chat.events.at(-1)?.type])
  function select(id: string) {
    setDrawer(null)
    go('tro-chuyen', id ? { id } : undefined)
    if (!id) sessionStorage.removeItem(last)
  }
  function update(row: Conversation) {
    client.setQueryData<Conversation[]>(key, (old) => [row, ...(old ?? []).filter((c) => c.id !== row.id)])
  }
  function remove(target: string) {
    const remaining = items.filter((c) => c.id !== target)
    client.setQueryData(key, remaining)
    select(remaining[0]?.id ?? '')
  }
  const list = (
    <ConversationList
      items={items}
      selected={id}
      running={chat.running}
      select={select}
      update={update}
      remove={remove}
    />
  )
  // Task 6 mounts Stage here with chat.events and attachContext.
  const stage = (
    <div className="chat-stage">
      <PageState compact icon={Video} message="Bản dựng sẽ hiện ở đây." />
    </div>
  )
  return (
    <>
      <aside className="chat-sidebar" aria-label="Hội thoại">
        {list}
      </aside>
      <section className="chat-center">
        <div className="chat-heading">
          <button
            className="icon-btn chat-toggle"
            title="Danh sách hội thoại"
            aria-label="Danh sách hội thoại"
            onClick={() => setDrawer('list')}
          >
            <PanelLeft aria-hidden />
          </button>
          <h1 title={current?.title}>{current?.title ?? 'Trò chuyện mới'}</h1>
          <button
            className="icon-btn"
            aria-label="Khung xem video"
            title="Khung xem video"
            aria-expanded={drawer === 'stage'}
            onClick={() => setDrawer(drawer === 'stage' ? null : 'stage')}
          >
            <PanelRight aria-hidden />
          </button>
        </div>
        <Thread chat={chat} fill={editor.fill} />
        <MessageInput current={current} chat={chat} editor={editor} update={update} />
      </section>
      {wide && drawer === 'stage' ? (
        <aside className="chat-preview" aria-label="Khung xem video">
          {stage}
        </aside>
      ) : (
        drawer && (
          <Drawer
            title={drawer === 'list' ? 'Danh sách hội thoại' : 'Khung xem video'}
            close={() => setDrawer(null)}
          >
            {drawer === 'list' ? list : stage}
          </Drawer>
        )
      )}
    </>
  )
}
export default function ChatPage() {
  const route = useRoute()
  const id = route.params.get('id') ?? sessionStorage.getItem(last)
  const list = useQuery({ queryKey: key, queryFn: conversations, refetchInterval: 10000 })
  const current = list.data?.find((c) => c.id === id) ?? list.data?.[0]
  return (
    <main className="page chat-page" aria-label="Trò chuyện">
      {list.data ? (
        <Workspace
          key={current?.id}
          current={current}
          items={list.data}
          compose={route.params.has('compose') && current?.id === id}
        />
      ) : list.error ? (
        <PageState message={list.error.message} retry={() => list.refetch()} />
      ) : (
        <PageState message="Đang mở hội thoại…" />
      )}
    </main>
  )
}
