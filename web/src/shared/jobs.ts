import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { DubSubmission } from '../features/voice/api/dub'
import type { ProjectSubmission } from '../features/voice/api/projects'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError, stages, states, type Job, type Submission, type HistoryItem } from './api'

type Ticket =
  { client_request_id: string; job_id: string } | { client_request_id: string; pending: Submission | ProjectSubmission | DubSubmission }
const key = 'viv.job'
export function saveTicket(ticket: Ticket | null) {
  if (ticket) sessionStorage.setItem(key, JSON.stringify(ticket))
  else sessionStorage.removeItem(key)
}
export function restoreTicket(): Ticket | null {
  try {
    const t = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (t?.client_request_id && (t.job_id || t.pending?.client_request_id === t.client_request_id))
      return t
  } catch {
    /* A damaged browser entry cannot identify a job. */
  }
  return null
}

export const active = (j: Job) => j.state === 'queued' || j.state === 'running' || j.state === 'paused'
export function describe(j: Job) {
  const { done, total } = j.progress
  const stage = j.state === 'running' || j.state === 'queued' ? j.stage : null
  return [
    j.pause_requested ? 'Đang chờ tạm dừng' : stage ? stages[stage] : states[j.state],
    j.wait_reason,
    active(j) && total != null && total > 0 && [done, total].join('/') + ' câu',
    active(j) && j.queue_position != null && 'Vị trí ' + j.queue_position,
    j.error,
  ]
    .filter(Boolean)
    .join(' · ')
}

// Before the POST response arrives the UUID is the only durable identifier.
// A lost acknowledgement can be recovered with the identical idempotent body.
export async function resume(t: Ticket, queue: Job[]) {
  const j =
    'job_id' in t
      ? await api<Job>('jobs/' + encodeURIComponent(t.job_id))
      : (queue.find((j) => j.client_request_id === t.client_request_id) ??
        (await api<Job>('jobs', t.pending)))
  if (!j.job_id || j.client_request_id !== t.client_request_id)
    throw new ApiError('Máy chủ trả về sai mã yêu cầu.', 0)
  return j
}

// The queue is the only active query on some routes. Keep isolated section errors local.
function useConnectionLost() {
  const cache = useQueryClient().getQueryCache()
  return useSyncExternalStore(
    (notify) => cache.subscribe(notify),
    () => {
      const active = cache.findAll({ type: 'active' })
      const failed = active.filter(({ state: { error } }) =>
        error instanceof ApiError && (error.status === 0 || error.status >= 500),
      )
      return failed.length > 1 || (active.length === 1 && failed[0]?.queryKey[0] === 'queue')
    },
  )
}

export function useJobs() {
  const offline = useConnectionLost()
  const cache = useQueryClient()
  const [ticket, setTicket] = useState(restoreTicket)
  const locked = useRef(!!ticket)
  const [last, setLast] = useState<Job>()
  const [issue, setIssue] = useState('')
  const [unavailable, setUnavailable] = useState(false)
  const latest = last?.result?.history_id
  const result = useQuery({
    queryKey: ['history', 'latest', latest],
    queryFn: () => api<HistoryItem>('history/' + encodeURIComponent(latest!)),
    enabled: !!latest,
    retry: 2,
  })
  const queue = useQuery({
    queryKey: ['queue'],
    queryFn: async () => {
      const data = await api<{ jobs: Job[] }>('jobs?active=true&recoverable=true')
      if (!Array.isArray(data.jobs)) throw new ApiError('Chưa có hàng đợi.', 0)
      return data.jobs
    },
    refetchInterval: (q) => (q.state.error ? 5000 : q.state.data?.some(active) ? 1500 : 4000),
  })
  const status = useQuery({
    queryKey: ['job', ticket?.client_request_id],
    enabled: !!ticket && ('job_id' in ticket || queue.isSuccess),
    queryFn: () => resume(ticket!, queue.data ?? []),
    refetchInterval: (q) =>
      q.state.error ? false : q.state.data && active(q.state.data) ? 1000 : false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  function remember(next: Ticket | null) {
    saveTicket(next)
    locked.current = !!next
    setTicket(next)
  }
  useEffect(() => {
    if (!ticket) return
    if (status.error instanceof ApiError && status.error.status >= 400 && status.error.status < 500) {
      if ('pending' in ticket && [404, 405].includes(status.error.status)) setUnavailable(true)
      else setIssue(status.error.message)
      remember(null)
      queue.refetch()
      return
    }
    const j = status.data
    if (!j) return
    if (!active(j)) {
      setLast(j)
      remember(null)
      if (j.state === 'done') cache.invalidateQueries({ queryKey: ['history'] })
      queue.refetch()
    } else if ('pending' in ticket)
      remember({ client_request_id: j.client_request_id, job_id: j.job_id })
  }, [ticket, status.data, status.error, cache])

  const cancel = useMutation({
    mutationFn: (id: string) => api<Job>('jobs/' + encodeURIComponent(id) + '/cancel', {}),
    onSuccess: (j) => {
      if (ticket?.client_request_id === j.client_request_id) status.refetch()
      queue.refetch()
    },
  })
  const control = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'pause' | 'resume' | 'retry' }) =>
      api<Job>('jobs/' + encodeURIComponent(id) + '/' + action, {}),
    onSuccess: (j) => {
      if (ticket?.client_request_id === j.client_request_id) status.refetch()
      else if (!locked.current && j.state !== 'paused' && !j.pause_requested) {
        cache.setQueryData(['job', j.client_request_id], j)
        remember({ client_request_id: j.client_request_id, job_id: j.job_id })
      }
      queue.refetch()
    },
  })
  function submit(request: Omit<Submission, 'client_request_id'> | Omit<ProjectSubmission, 'client_request_id'> | Omit<DubSubmission, 'client_request_id'>) {
    if (locked.current || !queue.isSuccess) return
    setLast(undefined)
    setIssue('')
    cancel.reset()
    const pending = { ...request, client_request_id: crypto.randomUUID() }
    try {
      remember({ client_request_id: pending.client_request_id, pending })
    } catch {
      setIssue('Không lưu được mã việc. Hãy cho phép lưu dữ liệu trong thẻ này.')
    }
  }
  const current = status.data
  return {
    offline,
    submit,
    control,
    cancel,
    issue,
    last,
    current,
    result,
    others: queue.data?.filter((j) => j.client_request_id !== ticket?.client_request_id) ?? [],
    busy: !!ticket,
    problem: unavailable
      ? 'Dịch vụ tạo giọng chưa sẵn sàng.'
      : status.isError
        ? 'Mất kết nối khi theo dõi việc.'
        : queue.isError
          ? 'Chưa kết nối được dịch vụ tạo giọng.'
          : queue.isPending
            ? 'Đang kết nối dịch vụ tạo giọng…'
            : '',
    canRetry: unavailable || status.isError || queue.isError,
    retry: async () => {
      if (status.isError) return status.refetch()
      if ((await queue.refetch()).isSuccess) setUnavailable(false)
    },
  }
}
export type Jobs = ReturnType<typeof useJobs>
