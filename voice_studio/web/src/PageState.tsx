import { CircleAlert, LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useApp } from './app'

export function LoadFailure() {
  return <p className="meta">Chưa tải được.</p>
}

export function QueryFailure({ message, retry }: { message: string; retry: () => void }) {
  const { jobs } = useApp()
  if (jobs.offline) return <LoadFailure />
  return (
    <div className="surface padded flex flex-wrap items-center gap-3" role="alert">
      <CircleAlert aria-hidden className="text-(--faint)" />
      <p className="warn">{message}</p>
      <button type="button" className="btn" onClick={retry}>
        Thử lại
      </button>
    </div>
  )
}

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
  const { jobs } = useApp()
  if (retry && jobs.offline) return <LoadFailure />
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
