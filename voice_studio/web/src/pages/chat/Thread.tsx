import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ArrowDown, ArrowUpLeft, Clapperboard, Link2, Mic, Scissors, Video } from 'lucide-react'
import { engines, type Message, type VideoContext } from '../../api/chat'
import { threadItems } from './events'
import { ArtifactCard } from './ArtifactCard'
import { JobCard } from './JobCard'
import { ApprovalCard } from './ApprovalCard'
import { QuestionCard } from './QuestionCard'
import { ToolStep } from './ToolStep'
import type { Chat } from './useConversation'

const entries = [
  [Clapperboard, 'Làm video từ ý tưởng', 'Tôi muốn làm video về '],
  [Link2, 'Từ bài viết hoặc link', 'Làm video từ bài viết này giúp tôi. Đây là nội dung hoặc đường dẫn: '],
  [Video, 'Sửa video có sẵn', 'Tôi muốn sửa video đính kèm. Hãy '],
  [Scissors, 'Cắt video dài thành Shorts', 'Hãy tìm các đoạn hay trong video đính kèm để cắt thành Shorts. '],
  [Mic, 'Tạo giọng đọc', 'Tạo giọng đọc cho đoạn sau: '],
] as const

const Reply = memo(function Reply({ text }: { text: string }) {
  return (
    <div className="chat-prose">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node, href, children }) =>
            href && /^https?:\/\//i.test(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>
                {node?.position ? text.slice(node.position.start.offset, node.position.end.offset) : children}
              </span>
            ),
          img: ({ alt }) => <span>{alt}</span>,
          table: ({ children }) => (
            <div className="overflow-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  )
})

export function contextLabel(ctx: VideoContext) {
  const sec = Math.floor(ctx.at_sec)
  return 'Cảnh ' + ctx.scene_id + ' · ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')
}

export function Thread({ chat, fill }: { chat: Chat; fill: (msg: Partial<Message>) => void }) {
  const items = useMemo(() => threadItems(chat.events), [chat.events])
  const log = useRef<HTMLDivElement>(null)
  const [follow, showFollow] = useState(true)
  // Read by the resize observer in the same frame as a scroll, before React renders again.
  const following = useRef(true)
  function setFollow(on: boolean) {
    following.current = on
    showFollow(on)
  }
  const lastPrompt = useRef<Element | null>(null)
  const lastTop = useRef(0)
  function latest() {
    const el = log.current!
    el.scrollTop = el.scrollHeight
    lastTop.current = el.scrollTop
    setFollow(true)
  }
  /** Still following, unless the reader has moved up and the scroll event is yet to come. */
  function keeps(el: HTMLElement) {
    if (el.scrollTop < lastTop.current && el.scrollHeight - el.scrollTop - el.clientHeight >= 48) setFollow(false)
    return following.current
  }
  useLayoutEffect(() => {
    const el = log.current!
    if (!follow || !keeps(el)) return
    const card = el.querySelector<HTMLElement>('.chat-prompt')
    if (card && lastPrompt.current !== card) {
      card.focus({ preventScroll: true })
      el.scrollTop += card.getBoundingClientRect().top - el.getBoundingClientRect().top - 12
      lastTop.current = el.scrollTop
    } else if (!card) latest()
    lastPrompt.current = card
  }, [items, follow])
  // A video or image takes its real height only after it loads.
  const started = items.length > 0
  useEffect(() => {
    const el = log.current!
    if (!follow || !el.firstElementChild) return
    const observer = new ResizeObserver(() => {
      if (keeps(el) && !el.querySelector('.chat-prompt')) latest()
    })
    observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [follow, started])
  return (
    <div className="chat-reader">
      <div
        className="chat-log"
        role="log"
        aria-label="Tin nhắn trong hội thoại"
        ref={log}
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget
          // Only the reader moving up stops following. New content also puts the end out of view.
          if (el.scrollHeight - el.scrollTop - el.clientHeight < 48) setFollow(true)
          else if (el.scrollTop < lastTop.current) setFollow(false)
          lastTop.current = el.scrollTop
        }}
      >
        {!items.length ? (
          <div className="chat-intro">
            <h2>Bạn muốn bắt đầu từ đâu?</h2>
            {entries.map(([Icon, title, text]) => (
              <button key={title} onClick={() => fill({ text })}>
                <Icon aria-hidden />
                {title}
                <ArrowUpLeft aria-hidden />
              </button>
            ))}
          </div>
        ) : (
          <div className="chat-messages">
            {items.map((item) => {
              const { key } = item
              switch (item.type) {
                case 'engine':
                  return (
                    <p className="chat-engine meta" key={key}>
                      Từ đây dùng {engines.find((e) => e.id === item.engine)?.label ?? item.engine}
                    </p>
                  )
                case 'user':
                  if (item.role === 'system')
                    return (
                      <p key={key} className="meta">
                        {item.text.includes('không thành công') ? 'Tự tìm lỗi của lần dựng vừa rồi' : 'Tự xem lại bản vừa dựng'}
                      </p>
                    )
                  return (
                    <div key={key} className="chat-user">
                      {item.context && <small>{contextLabel(item.context)}</small>}
                      <p>{item.text}</p>
                      {item.attachments?.map((f) => (
                        <small key={f}>{f.replace(/^[a-f0-9]{32}-/, '')}</small>
                      ))}
                      {item.queued && <small>Đang xếp hàng</small>}
                    </div>
                  )
                case 'text':
                  return <Reply key={key} text={item.text} />
                case 'steps':
                  return <ToolStep key={key} steps={item.steps} ended={item.ended} />
                case 'question':
                case 'approval': {
                  if (item.answer && 'answers' in item.answer) {
                    return (
                      <div key={key} className="meta">
                        {Object.entries(item.answer.answers).map(([question, value]) => (
                          <p key={question}>
                            {question} <strong>{value}</strong>
                          </p>
                        ))}
                      </div>
                    )
                  }
                  if (item.type === 'question' && item.next_message && item.answer)
                    return (
                      <p key={key} className="meta">
                        {item.questions[0].question}
                      </p>
                    )
                  if (item.expired || item.answer) {
                    const label = item.expired
                      ? 'Đã hết hiệu lực'
                      : item.answer && 'allow' in item.answer && item.answer.allow
                        ? 'Đã cho phép'
                        : item.type === 'approval'
                          ? 'Đã từ chối'
                          : 'Đã bỏ qua'
                    return (
                      <p key={key} className="meta">
                        {item.type === 'approval'
                          ? item.title
                          : item.questions.map((q) => q.question).join(' ')}{' '}
                        · {label}
                      </p>
                    )
                  }
                  return item.type === 'question' ? (
                    <QuestionCard
                      key={key}
                      id={item.request_id}
                      questions={item.questions}
                      answer={
                        item.next_message
                          ? (rid, body) =>
                              chat.send({
                                // The question can be answered once, even after a double click.
                                client_id: 'answer-' + rid,
                                text: 'answers' in body ? Object.values(body.answers).join('\n') : 'Bỏ qua',
                                attachments: [],
                              })
                          : chat.answer
                      }
                    />
                  ) : (
                    <ApprovalCard key={key} data={item} answer={chat.answer} />
                  )
                }
                case 'artifact':
                  return <ArtifactCard key={key} item={item} />
                case 'job':
                  return <JobCard key={key} job={item} />
                case 'limit':
                  return (
                    <p className="warn" key={key}>
                      Hết hạn mức.
                      {item.resets_at
                        ? ' Có thể dùng lại lúc ' +
                          new Date(item.resets_at * 1000).toLocaleString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            day: '2-digit',
                            month: '2-digit',
                          }) +
                          '.'
                        : ''}
                    </p>
                  )
                case 'turn_end':
                  return (
                    <div className="chat-end meta" key={key}>
                      <span className={item.status === 'stopped' ? '' : 'warn'}>
                        {item.status === 'interrupted'
                          ? 'Lượt này bị ngắt.'
                          : item.status === 'stopped'
                            ? 'Đã dừng.'
                            : item.error || 'Không thể hoàn thành lượt này.'}
                      </span>
                      {(item.status === 'interrupted' || item.retryable) && item.message && (
                        <button className="btn" onClick={() => fill(item.message!)}>
                          {item.status === 'interrupted' ? 'Tiếp tục' : 'Soạn lại'}
                        </button>
                      )}
                    </div>
                  )
              }
            })}
            {chat.running &&
              !items.some(
                (i) => (i.type === 'question' || i.type === 'approval') && !i.expired && !i.answer,
              ) && <p className="meta">Đang làm…</p>}
          </div>
        )}
      </div>
      {!follow && items.length > 0 && (
        <button className="btn chat-latest" onClick={latest}>
          <ArrowDown aria-hidden />
          Tới tin mới nhất
        </button>
      )}
    </div>
  )
}
