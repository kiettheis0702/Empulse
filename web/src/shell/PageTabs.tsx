import { useLayoutEffect, useRef } from 'react'
import type { Group } from './nav'

export function PageTabs({ group, current }: { group: Group; current: string }) {
  const active = useRef<HTMLAnchorElement>(null)
  useLayoutEffect(() => {
    const center = () => active.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
    center()
    window.addEventListener('resize', center)
    return () => window.removeEventListener('resize', center)
  }, [current])
  if (group.pages.length < 2) return null
  return (
    <nav className="page-tabs" aria-label={group.label}>
      {group.pages.map(({ id, label }) => (
        <a
          key={id}
          ref={current === id ? active : null}
          href={'#/' + id}
          aria-current={current === id ? 'page' : undefined}
        >
          {label}
        </a>
      ))}
    </nav>
  )
}
