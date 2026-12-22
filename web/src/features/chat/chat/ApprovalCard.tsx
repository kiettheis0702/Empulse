import { useState } from 'react'
import { ShieldQuestion } from 'lucide-react'
import { ApiError } from '../../../shared/api'
import type { Answer, Respond } from '../api/chat'
import type { Approval } from './events'

export function useReply(id: string, answer: Respond) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(body: Answer) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await answer(id, body)
    } catch (e) {
      const expired = e instanceof ApiError && e.status === 409
      setError(expired ? 'Yêu cầu đã hết hiệu lực.' : (e as Error).message)
      setBusy(expired)
    }
  }
  return { busy, error, submit }
}

export function ApprovalCard({ data, answer }: { data: Approval; answer: Respond }) {
  const { busy, error, submit } = useReply(data.request_id, answer)
  return (
    <section className="surface padded chat-prompt" tabIndex={-1} aria-label="Yêu cầu cấp quyền">
      <h3 className="item-title flex items-center gap-2">
        <ShieldQuestion aria-hidden />
        {data.title}
      </h3>
      <p className={data.risk === 'high' ? 'warn' : ''}>{data.reason}</p>
      <pre tabIndex={0} dir="ltr">
        {data.detail}
      </pre>
      <div className="flex flex-wrap gap-2">
        <button className="btn" disabled={busy} onClick={() => submit({ allow: false })}>
          Từ chối
        </button>
        <button className="btn accent" disabled={busy} onClick={() => submit({ allow: true })}>
          Cho phép
        </button>
        {data.can_remember === true && (
          <button className="btn" disabled={busy} onClick={() => submit({ allow: true, always: true })}>
            Luôn cho phép trong hội thoại này
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="warn">
          {error}
        </p>
      )}
    </section>
  )
}
