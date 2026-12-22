import type { ComponentPropsWithoutRef } from 'react'
import { ChevronDown } from 'lucide-react'

export function FieldSelect({ className = '', ...props }: ComponentPropsWithoutRef<'select'>) {
  return (
    <span className={`select-field ${className}`}>
      <select className="field" {...props} />
      <ChevronDown aria-hidden="true" />
    </span>
  )
}
