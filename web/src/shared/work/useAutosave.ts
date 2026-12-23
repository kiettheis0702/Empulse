import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../api'

// Mount once per document (key by session). Serialize writes so the next edit
// always uses the revision returned by the preceding save.
export function useAutosave<T>(
  base: string,
  save: (value: T, base: string, options: { keepalive: boolean }) => Promise<{ base: string }>,
) {
  const leaving = useRef(false)
  const revision = useRef(base)
  const write = useRef(save)
  write.current = save
  const pending = useRef<{ value: T }>()
  const running = useRef<Promise<void>>()
  const timer = useRef<number>()
  const [status, setStatus] = useState<'idle' | 'dirty' | 'saving' | 'saved' | 'conflict' | 'error'>('idle')
  function flush(): Promise<void> {
    clearTimeout(timer.current)
    if (running.current) return running.current.then(() => (pending.current ? flush() : undefined))
    const next = pending.current
    if (!next) return Promise.resolve()
    pending.current = undefined
    setStatus('saving')
    const request = write.current
    running.current = Promise.resolve()
      .then(() => request(next.value, revision.current, { keepalive: leaving.current }))
      .then((result) => {
        revision.current = result.base
        setStatus(pending.current ? 'dirty' : 'saved')
      })
      .catch((e) => {
        pending.current ??= next
        setStatus(e instanceof ApiError && e.status === 409 ? 'conflict' : 'error')
      })
      .finally(() => {
        running.current = undefined
      })
    return running.current
  }
  function change(value: T) {
    pending.current = { value }
    setStatus('dirty')
    clearTimeout(timer.current)
    timer.current = window.setTimeout(flush, 600)
  }
  function reset(newBase: string) {
    if (running.current) return false
    clearTimeout(timer.current)
    pending.current = undefined
    revision.current = newBase
    setStatus('idle')
    return true
  }
  useEffect(() => {
    const leave = () => {
      leaving.current = true
      void flush()
    }
    const resume = () => {
      leaving.current = false
    }
    window.addEventListener('pageshow', resume)
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      window.removeEventListener('pageshow', resume)
      leave()
    }
  }, [])
  return {
    status,
    change,
    flush,
    onBlur: flush,
    retry: flush,
    reset,
    base: revision.current,
  }
}
