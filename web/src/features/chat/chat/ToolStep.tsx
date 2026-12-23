import { ChevronRight } from 'lucide-react'
import type { Step } from './events'

export function ToolStep({ steps, ended }: { steps: Step[]; ended?: boolean }) {
  const active = !ended && steps.find((step) => step.ok === undefined)
  const failed = steps.filter((step) => step.ok === false).length
  return (
    <details className="chat-tools">
      <summary>
        <ChevronRight aria-hidden />
        <span>{active ? active.label + '…' : 'Đã làm ' + steps.length + ' bước'}</span>
        {!!failed && <span className="warn">{failed} lỗi</span>}
      </summary>
      {steps.map((step) => (
        <div key={step.tool_id} className="mb-3">
          <div className="flex gap-3 items-center">
            <strong>{step.label}</strong>
            <span className={step.ok === false ? 'warn' : 'meta'}>
              {step.ok === true ? 'Xong' : step.ok === false ? 'Lỗi' : ended ? 'Đã dừng' : 'Đang làm'}
            </span>
          </div>
          <pre>{step.detail}</pre>
          {step.summary && <p className="meta whitespace-pre-wrap">{step.summary}</p>}
        </div>
      ))}
    </details>
  )
}
