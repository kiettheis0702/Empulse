import { useState } from 'react'
import type { Respond } from '../../api/chat'
import type { Question } from './events'
import { useReply } from './ApprovalCard'

export function QuestionCard({
  id,
  questions,
  answer,
}: {
  id: string
  questions: Question[]
  answer: Respond
}) {
  const { busy, error, submit } = useReply(id, answer)
  const [values, setValues] = useState(() => questions.map(() => ({ labels: [] as string[], text: '' })))
  const answers = Object.fromEntries(
    questions.map((q, i) => [
      q.question,
      [...values[i].labels, values[i].text.trim()].filter(Boolean).join(', '),
    ]),
  )
  const complete = Object.values(answers).every(Boolean)
  return (
    <form
      className="surface padded chat-prompt"
      tabIndex={-1}
      aria-label="Câu hỏi"
      onSubmit={(e) => {
        e.preventDefault()
        if (complete) submit({ answers })
      }}
    >
      {questions.map((q, i) => {
        const { labels, text } = values[i]
        function change(next: string[], other: string) {
          setValues(values.map((v, j) => (j === i ? { labels: next, text: other } : v)))
        }
        return (
          <fieldset disabled={busy} key={i}>
            <legend className="item-title">{q.question}</legend>
            {q.multiSelect && <small>Chọn một hoặc nhiều phương án.</small>}
            {q.options.map((o) => (
              <label key={o.label}>
                <input
                  type={q.multiSelect ? 'checkbox' : 'radio'}
                  name={id + '-' + i}
                  checked={labels.includes(o.label)}
                  onChange={(e) =>
                    q.multiSelect
                      ? change(
                          e.target.checked ? [...labels, o.label] : labels.filter((l) => l !== o.label),
                          text,
                        )
                      : change([o.label], '')
                  }
                />
                <span>
                  <span>{o.label}</span>
                  {o.description && <small>{o.description}</small>}
                </span>
              </label>
            ))}
            <input
              className="field w-full mt-2"
              name={'other-' + i}
              value={text}
              aria-label={'Ý khác cho câu ' + (i + 1)}
              placeholder="Ý khác…"
              autoComplete="off"
              onChange={(e) => change(q.multiSelect ? labels : [], e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
              }}
            />
          </fieldset>
        )
      })}
      <div className="flex flex-wrap gap-2">
        <button className="btn accent" disabled={!complete || busy}>
          Trả lời
        </button>
        <button type="button" disabled={busy} onClick={() => submit({ allow: false })}>
          Bỏ qua
        </button>
      </div>
      {error && (
        <p role="alert" className="warn">
          {error}
        </p>
      )}
    </form>
  )
}
