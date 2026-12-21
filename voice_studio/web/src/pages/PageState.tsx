import { CircleAlert, LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type Props = {
  message: string
  icon?: LucideIcon
  retry?: () => void
  children?: ReactNode
}

export function PageState({
  message,
  retry,
  icon: Icon = retry ? CircleAlert : LoaderCircle,
  children,
}: Props) {
  return (
    <div className="grid justify-items-center gap-3 px-4 py-8 text-center wrap-anywhere">
      <Icon aria-hidden className="text-(--faint)" />
      <p role={retry ? 'alert' : 'status'}>{message}</p>
      {retry && (
        <button className="btn" onClick={retry}>
          Thử lại
        </button>
      )}
      {children}
    </div>
  )
}
