import { useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api'

export interface Version {
  id: string
  name: string
  kind: string
  duration: number
  width: number
  height: number
  size_mb: number | null
  updated: number | null
  url: string
  poster: string | null
  srt: string | null
}
export const stamp = (x: Version) => x.id + ':' + x.updated
export const labels = { done: 'Đã xong', draft: 'Bản nháp', todo: 'Chưa dựng' }
export interface Video {
  key: string
  title: string
  channel: string
  slug: string | null
  status: keyof typeof labels
  building: boolean
  aspect: string | null
  updated: number | null
  versions: Version[]
}
interface Library {
  items: Video[]
  refreshing: boolean
  error: string | null
}
// The status alone, without buffering an entire MP4 in memory. 0 means that the server did not answer.
export async function probe(url: string) {
  try {
    const res = await fetch(url, { headers: { Range: 'bytes=0-0' } })
    await res.body?.cancel()
    return res.status
  } catch {
    return 0
  }
}

const key = ['videos-library']
const fetchLibrary = () => api<Library>('videos-library')

// A single observer owns the refresh schedule even while the library page is unmounted.
export function useBuilding(onVideo: boolean) {
  const { data, refetch } = useQuery({
    queryKey: key,
    queryFn: fetchLibrary,
    enabled: () => !document.hidden,
    refetchInterval: (query) => {
      const list = query.state.data
      if (document.hidden) return false
      return list?.refreshing ? 3000 : list?.items?.some((item) => item.building) ? 10000 : false
    },
  })
  const previous = useRef(onVideo)
  useEffect(() => {
    function refresh() {
      if (!document.hidden) void refetch({ cancelRefetch: false })
    }
    if (onVideo && !previous.current) refresh()
    previous.current = onVideo
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [onVideo, refetch])
  return data?.items?.filter((item) => item.building).length ?? 0
}

export function useLibrary() {
  const client = useQueryClient()
  const query = useQuery({ queryKey: key, queryFn: fetchLibrary, enabled: false })
  async function retry() {
    try {
      const value = await api<Library>('videos-library/refresh', {})
      client.setQueryData(key, value)
    } catch {
      void query.refetch()
    }
  }
  return { ...query, retry }
}

const pad = (n: number) => String(n).padStart(2, '0')
export function clock(seconds: number) {
  const total = Math.round(seconds)
  return Math.floor(total / 60) + ':' + pad(total % 60)
}
export function date(updated: number | null) {
  if (updated === null) return '—'
  const d = new Date(updated * 1000)
  return (
    pad(d.getDate()) +
    '/' +
    pad(d.getMonth() + 1) +
    '/' +
    d.getFullYear() +
    ' ' +
    pad(d.getHours()) +
    ':' +
    pad(d.getMinutes())
  )
}
