import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api'
import { active, type Job } from '../../shared/work'
import { elapsed, layout, type Caption, type Project } from './model'

export function exportMessage(result: Job['result']) {
  if (result?.installed) return 'Đã chuyển sang CapCut. Mở CapCut để làm tiếp.'
  const url = String(result?.url)
  if (url.endsWith('.fcpxml')) return 'Đã xuất tệp DaVinci Resolve.'
  if (url.endsWith('.xml')) return 'Đã xuất tệp Premiere.'
  return 'Đã xuất phụ đề.'
}

type Tracks = Record<string, Caption[]>

// A word spanning a cut belongs to the side containing its midpoint.
// Resolve the clock after recognition, including any unsaved edits.
export function mapTranscript(p: Project, tracks: Tracks): Caption[] {
  const { starts, lengths } = layout(p.segments)
  const result: Caption[] = []
  p.segments.forEach((seg, i) => {
    const cues = tracks[seg.source || p.source] || []
    const start = starts[i],
      end = starts[i + 1] ?? start + lengths[i]
    for (const cue of cues) {
      if (cue.t1 <= seg.start || cue.t0 >= seg.end) continue
      const words = []
      for (const w of cue.words) {
        const mid = (w.t0 + w.t1) / 2
        if (mid < seg.start || mid >= seg.end) continue
        const t0 = Math.max(start, start + elapsed(seg, w.t0))
        const t1 = Math.min(end, start + elapsed(seg, w.t1))
        if (t1 > t0) words.push({ text: w.text, t0, t1 })
      }
      if (words.length) result.push({ words, t0: words[0].t0, t1: words.at(-1)!.t1 })
    }
  })
  return result
}

export function useTranscript(
  path: string,
  job: Job | undefined,
  p: Project,
  change: (p: Project) => void,
  flush: () => Promise<string | undefined>,
  refresh: () => void,
  setError: (message: string) => void,
) {
  const [submitting, setSubmitting] = useState(false)
  const key = 'edit-transcript:' + path
  const token = job?.state === 'done' ? String(job.result?.token || '') : ''
  const pending = !!token && localStorage.getItem(key) !== token
  const data = useQuery({
    queryKey: ['edit-transcript', path, token],
    enabled: pending,
    queryFn: () => api<Tracks>(path + '/transcript/' + encodeURIComponent(token)),
    gcTime: 0,
  })
  useEffect(() => {
    if (data.error) setError(data.error.message)
  }, [data.error, setError])
  useEffect(() => {
    if (!pending || !data.data || localStorage.getItem(key) === token) return
    localStorage.setItem(key, token)
    if (p.captions.length) return
    const captions = mapTranscript(p, data.data)
    if (captions.length) change({ ...p, captions })
    else setError('Không tìm thấy lời nói trong các đoạn đang dùng.')
  }, [data.data, p, pending, key, token, change, setError])
  async function transcribe() {
    setSubmitting(true)
    try {
      const base = await flush()
      if (!base) return
      await api(path + '/captions', { base })
      refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSubmitting(false)
    }
  }
  return { transcribe, transcribing: submitting || !!(job && active(job)) || data.isFetching }
}
