import { CircleAlert, LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type Props = {
  message: string
  compact?: boolean
  icon?: LucideIcon
  retry?: () => void
  children?: ReactNode
}

export function PageState({
  message,
  compact,
  retry,
  icon: Icon = retry ? CircleAlert : LoaderCircle,
  children,
}: Props) {
  return (
    <div className={compact ? 'page-state compact' : 'page-state'}>
      <Icon aria-hidden />
      <p className={compact ? (retry ? 'warn' : 'meta') : undefined} role={retry ? 'alert' : 'status'}>
        {message}
      </p>
      {retry && (
        <button className="btn" onClick={retry}>
          Thử lại
        </button>
      )}
      {children}
    </div>
  )
}
