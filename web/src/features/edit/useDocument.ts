import { useEffect, useRef, useState } from 'react'
import { api, ApiError } from '../../shared/api'
import { useAutosave, type Source } from '../../shared/work'
import { step, type History, type Project, type Session } from './model'

export function useDocument(path: string, initial: Session, refreshJobs: () => void) {
  const cache = 'draft:' + path
  const [history, setHistory] = useState<History>(() => ({
    past: [],
    present: initial.project,
    future: [],
  }))
  const current = useRef(history)
  const revision = useRef(initial.base)
  const saved = useRef(initial.project)
  const files = useRef(new Set<string>())
  const [meta, set] = useState(initial)
  const [newer, setNewer] = useState<Session>()
  const [error, setError] = useState('')
  const [pollError, setPollError] = useState('')
  const pending = useRef('')
  async function updateProxy(refs: string[]) {
    if (!refs.length || pending.current === refs.join()) return
    pending.current = refs.join()
    try {
      await api(path + '/proxy', {})
      refreshJobs()
    } catch (e) {
      setError((e as Error).message)
    }
  }
  const save = useAutosave<Project>(initial.base, async (project, base, { keepalive }) => {
    const refs = Array.from(files.current)
    const body = JSON.stringify({ base, project, refs })
    const res = await fetch('/v1/' + path, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: keepalive && new Blob([body]).size < 64000,
    })
    const data = await res.json()
    if (!res.ok) {
      if (res.status === 409) setNewer(await api<Session>(path))
      else setError(data.detail)
      throw new ApiError(data.detail, res.status)
    }
    revision.current = data.base
    saved.current = project
    setError('')
    if (current.current.present === project) sessionStorage.removeItem(cache)
    set((m) => ({
      ...m,
      windows: data.windows,
      base: data.base,
      updated: Date.now() / 1000,
    }))
    if (refs.length) {
      refs.forEach((ref) => files.current.delete(ref))
      // The PUT committed. A failed metadata refresh must never roll back its base.
      void api<Session>(path)
        .then((doc) => {
          if (doc.base !== revision.current) return
          set((m) => ({
            ...m,
            missing: doc.missing,
            pending: doc.pending,
            assets: { ...m.assets, ...doc.assets },
          }))
          void updateProxy(doc.pending)
        })
        .catch((e) => setError(e.message))
    }
    return data
  })
  const live = useRef(save)
  live.current = save
  function remember() {
    try {
      sessionStorage.setItem(
        cache,
        JSON.stringify({
          project: current.current.present,
          base: revision.current,
          refs: Array.from(files.current),
        }),
      )
    } catch {
      setError('Chưa lưu được')
    }
  }
  function change(next: Project | 'undo' | 'redo') {
    const h = step(current.current, next)
    if (h === current.current) return
    current.current = h
    setHistory(h)
    live.current.change(h.present)
  }
  function register(s: Source) {
    files.current.add(s.ref)
    set((m) => ({
      ...m,
      assets: {
        ...m.assets,
        [s.ref]: {
          name: s.name,
          url: s.url!,
          peaks: [],
          duration: s.duration ?? undefined,
          image: s.kind === 'image',
        },
      },
    }))
  }
  useEffect(() => {
    let mounted = true
    const before = (e: BeforeUnloadEvent) => {
      if (current.current.present !== saved.current) {
        remember()
        e.preventDefault()
        e.returnValue = true
      }
    }
    async function poll() {
      if (document.hidden || live.current.status === 'saving') return
      const base = revision.current
      try {
        const doc = await api<Session>(path + '?known=' + base)
        if (!mounted || base !== revision.current) return
        setPollError('')
        if (doc.base !== base) setNewer(doc)
        else {
          if (doc.pending.length || !pending.current)
            set((m) =>
              m.missing.join() === doc.missing.join() && m.pending.join() === doc.pending.join()
                ? m
                : { ...m, missing: doc.missing, pending: doc.pending },
            )
          if (doc.pending.length) void updateProxy(doc.pending)
          else if (pending.current) {
            const fresh = await api<Session>(path)
            if (mounted && fresh.base === revision.current) {
              pending.current = ''
              set((m) => ({
                ...m,
                pending: fresh.pending,
                windows: fresh.windows,
                assets: { ...m.assets, ...fresh.assets },
              }))
            }
          }
        }
      } catch (e) {
        if (mounted)
          setPollError(
            e instanceof ApiError
              ? e.message
              : 'Không kết nối được với ViVoice. Kiểm tra máy chủ và thử lại.',
          )
      }
    }
    const timer = setInterval(poll, 3000)
    const draft = sessionStorage.getItem(cache)
    if (draft) {
      const data = JSON.parse(draft)
      files.current = new Set(data.refs)
      change(data.project)
      if (data.base !== revision.current) {
        live.current.reset(data.base)
        setNewer(initial)
      }
    }
    void updateProxy(initial.pending)
    window.addEventListener('beforeunload', before)
    return () => {
      mounted = false
      clearInterval(timer)
      window.removeEventListener('beforeunload', before)
      if (current.current.present !== saved.current) remember()
    }
  }, [])
  function accept() {
    if (!newer || !save.reset(newer.base)) return
    revision.current = newer.base
    saved.current = newer.project
    current.current = step(current.current, newer.project)
    setHistory(current.current)
    set({ ...newer, assets: { ...meta.assets, ...newer.assets } })
    setNewer(undefined)
    setError('')
    sessionStorage.removeItem(cache)
    void updateProxy(newer.pending)
  }
  async function flush() {
    await save.flush()
    if (saved.current !== current.current.present) return
    return revision.current
  }
  return {
    meta,
    history,
    change,
    accept,
    newer,
    error: error || pollError,
    setError,
    register,
    save,
    flush,
  }
}
