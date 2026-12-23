import { useState, useEffect, useRef } from 'react'
import { api, ApiError } from '../../shared/api'
import { useAutosave, type Job } from '../../shared/work'
import { patch, type Clip, type Session } from './ShortsModel'

export function useShortsDocument(path: string, data: Session) {
  const [doc, setDoc] = useState(data)
  const dirty = useRef(new Map<string, Clip>())
  const revision = useRef(data.base)
  const replacing = useRef(false)
  const writing = useRef(false)
  const epoch = useRef(0)
  const [conflict, mark] = useState(false)
  const saved = useAutosave<Clip[]>(data.base, async (clips, base, { keepalive }) => {
    epoch.current++
    writing.current = true
    try {
      const res = await fetch('/v1/' + path, {
        method: 'PATCH',
        keepalive,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base, patches: clips.map(patch) }),
      })
      if (res.status === 409) mark(true)
      if (!res.ok) throw new ApiError('Chưa lưu được', res.status)
      const next: Session = await res.json()
      revision.current = next.base
      clips.forEach((c) => {
        if (dirty.current.get(c.id) === c) dirty.current.delete(c.id)
      })
      setDoc((old) => ({
        ...old,
        base: next.base,
        clips: next.clips.map((c) => dirty.current.get(c.id) ?? c),
      }))
      return next
    } finally {
      writing.current = false
      epoch.current++
    }
  })
  useEffect(() => {
    // Background completion only changes export status. Keep pending input and its base.
    setDoc((prev) => ({
      ...prev,
      missing: data.missing,
      clips: prev.clips.map((c) => {
        const remote = data.clips.find((x) => x.id === c.id)
        return remote && !dirty.current.has(c.id) && revision.current === data.base
          ? { ...c, status: remote.status }
          : c
      }),
    }))
  }, [data])

  function load(next: Session) {
    if (!saved.reset(next.base)) return
    epoch.current++
    dirty.current.clear()
    revision.current = next.base
    setDoc(next)
    mark(false)
  }
  async function accept() {
    const next = await api<Session>(path)
    load(next)
  }
  useEffect(() => {
    if (conflict) return
    let disposed = false
    let pending = false
    async function poll() {
      if (document.hidden || pending || writing.current || replacing.current) return
      pending = true
      const sent = epoch.current
      try {
        const next = await api<Session | { unchanged: true; missing?: boolean }>(
          path + '?base=' + encodeURIComponent(revision.current),
        )
        if (disposed || sent !== epoch.current) return
        if ('unchanged' in next) {
          if (typeof next.missing === 'boolean')
            setDoc((old) => (old.missing === next.missing ? old : { ...old, missing: !!next.missing }))
        } else if (next.base !== revision.current) {
          if (dirty.current.size) mark(true)
          else load(next)
        }
      } catch {
        // A failed background read should not disturb editing. Try again on the next tick.
      } finally {
        pending = false
      }
    }
    const interval = window.setInterval(poll, 3000)
    document.addEventListener('visibilitychange', poll)
    return () => {
      disposed = true
      clearInterval(interval)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [path, conflict])
  function edit(c: Clip, fields: Partial<Clip>) {
    if (replacing.current) return
    const next = {
      ...c,
      ...fields,
      ...('selected' in fields ? {} : { status: null }),
    }
    dirty.current.set(c.id, next)
    setDoc((old) => ({
      ...old,
      clips: old.clips.map((item) => (item.id === c.id ? next : item)),
    }))
    saved.change([...dirty.current.values()])
  }

  async function run(route: string, body: object) {
    await saved.flush()
    if (dirty.current.size) return
    replacing.current = route !== 'export' && !route.startsWith('bench/')
    epoch.current++
    try {
      const result = await api<Job | Session>(path + '/' + route, { ...body, base: revision.current })
      if (!('owner' in result)) load(result)
      return result
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) mark(true)
      else throw e
    } finally {
      replacing.current = false
    }
  }
  return { doc, saved, edit, conflict, accept, run }
}
