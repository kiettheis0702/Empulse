import { useQuery } from '@tanstack/react-query'
import { api } from '../api'

export type Source = {
  ref: string
  name: string
  kind: 'video' | 'image' | 'audio'
  duration: number | null
  width: number | null
  height: number | null
  size: number | null
  poster: string | null
  url: string | null
  missing: boolean
}
export type Job = {
  id: string
  kind: string
  owner: string
  title: string
  state: 'queued' | 'running' | 'done' | 'failed' | 'cancelled' | 'interrupted'
  stage: string
  step: number
  total: number
  progress: number | null
  reason: string
  log: string
  result: Record<string, unknown> | null
  created_at: number
  started_at: number | null
  finished_at: number | null
}
export function clock(seconds: number) {
  const ticks = Math.max(0, Math.round(seconds * 10))
  return (
    Math.floor(ticks / 600) +
    ':' +
    String(Math.floor(ticks / 10) % 60).padStart(2, '0') +
    (ticks % 10 ? ',' + (ticks % 10) : '')
  )
}
export function secs(seconds: number) {
  return seconds.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' giây'
}
export const active = (j: Job) => j.state === 'running' || j.state === 'queued'
export function useJobs(owner: string) {
  return useQuery({
    queryKey: ['work', 'jobs', owner],
    queryFn: () => api<Job[]>('work/jobs?owner=' + encodeURIComponent(owner)),
    enabled: !!owner,
    refetchInterval: (q) => (q.state.data?.some(active) ? 1000 : false),
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  })
}
export const getSource = (ref: string) => api<Source>('work/sources/' + encodeURIComponent(ref))

export function facts(source: Pick<Source, 'duration' | 'width' | 'height' | 'size'>) {
  const { duration, width, height, size } = source
  return [
    duration != null ? clock(Math.round(duration)) : null,
    width && height ? width + ' × ' + height : null,
    size ? (size / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' MB' : null,
  ]
    .filter(Boolean)
    .join(' · ')
}
