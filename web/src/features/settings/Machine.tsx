import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleCheck, CircleDashed, RefreshCw, Trash2 } from 'lucide-react'
import { api } from '../../shared/api'
import { FieldSelect } from '../../shared/FieldSelect'

type Summary = {
  checking: boolean
  error: string | null
  result: { ready: boolean; rows: [boolean, string, string][] } | null
}
type Cache = { total_takes: number; total_bytes: number; freed_bytes: number }
const machineKey = ['shelf', 'machine']
const cacheKey = ['shelf', 'cache']

function size(bytes: number) {
  const unit = bytes >= 2 ** 30 ? 3 : bytes >= 2 ** 20 ? 2 : bytes >= 1024 ? 1 : 0
  return (
    (bytes / 1024 ** unit).toLocaleString('vi-VN', {
      maximumFractionDigits: 1,
    }) +
    ' ' +
    ['byte', 'KB', 'MB', 'GB'][unit]
  )
}

function Takes() {
  const [days, setDays] = useState(30)
  const client = useQueryClient()
  const q = useQuery({
    queryKey: [...cacheKey, days],
    queryFn: () => api<Cache>('shelf/cache?days=' + days),
  })
  const prune = useMutation({
    mutationFn: (expected_bytes: number) => api<Cache>('shelf/cache', { days, expected_bytes }),
    onSettled: () => client.invalidateQueries({ queryKey: cacheKey }),
  })
  const data = q.data?.total_takes != null && q.data.freed_bytes != null ? q.data : undefined
  const amount = size(data?.freed_bytes ?? 0)
  return (
    <section className="surface padded">
      <h3 className="item-title">Bộ nhớ đệm giọng đọc</h3>
      {data && (
        <p className="meta">
          Đang dùng {size(data.total_bytes)}, {data.total_takes.toLocaleString('vi-VN')} câu. Các câu này giúp
          dựng lại nhanh. Xóa rồi thì lần sau phải đọc lại, lịch sử giọng vẫn còn.
        </p>
      )}
      <div className="start-actions" style={{ marginTop: 12 }}>
        <FieldSelect
          aria-label="Chọn"
          disabled={prune.isPending}
          value={days}
          onChange={(e) => {
            setDays(+e.target.value)
            prune.reset()
          }}
        >
          <option value={30}>Cũ hơn 30 ngày</option>
          <option value={90}>Cũ hơn 90 ngày</option>
          <option value={0}>Tất cả</option>
        </FieldSelect>
        {data && (
          <button
            className="btn quiet"
            disabled={!data.freed_bytes || q.isFetching || q.isError || prune.isPending}
            title={data.freed_bytes.toLocaleString('vi-VN') + ' byte'}
            onClick={() => {
              if (
                window.confirm(
                  'Dọn ' +
                    amount +
                    ' (' +
                    data.freed_bytes.toLocaleString('vi-VN') +
                    ' byte) trong bộ nhớ đệm giọng đọc?',
                )
              )
                prune.mutate(data.freed_bytes)
            }}
          >
            <Trash2 aria-hidden />
            Dọn {amount}
          </button>
        )}
      </div>
      {q.isPending && (
        <p role="status" className="meta">
          Đang đọc bộ nhớ đệm…
        </p>
      )}
      {q.error && (
        <button className="btn quiet" onClick={() => q.refetch()}>
          Thử lại
        </button>
      )}
      {(prune.error || q.error) && (
        <p role="alert" className="warn">
          {(prune.error || q.error)?.message}
        </p>
      )}
      {prune.data && (
        <p role="status" className="meta">
          Đã dọn {size(prune.data.freed_bytes)}.
        </p>
      )}
    </section>
  )
}

export function Machine() {
  const client = useQueryClient()
  const q = useQuery({
    queryKey: machineKey,
    queryFn: () => api<Summary>('shelf/machine'),
    refetchInterval: (q) => (q.state.data?.checking ? 1000 : false),
  })
  const refresh = useMutation({
    mutationFn: () => api<Summary>('shelf/machine', {}),
    onSuccess: (data) => client.setQueryData(machineKey, data),
  })
  const result = q.data?.result
  const issue = refresh.error?.message || q.error?.message || q.data?.error
  const busy = q.isPending || q.data?.checking || refresh.isPending
  return (
    <>
      <section className="surface padded">
        <div className="flex items-center gap-3">
          <h3 className="item-title" style={{ marginRight: 'auto' }}>
            Máy này
          </h3>
          <button className="btn quiet" disabled={busy} onClick={() => refresh.mutate()}>
            <RefreshCw aria-hidden />
            Kiểm tra lại
          </button>
        </div>
        {busy && (
          <p className="meta" role="status">
            Đang kiểm tra…
          </p>
        )}
        {issue && (
          <p className="warn" role="alert">
            {issue}
          </p>
        )}
        {result?.ready && <p className="meta">Đủ để dựng video, làm giọng đọc và phụ đề.</p>}
        {result?.rows && (
          <ul className="health">
            {result.rows.map(([ok, label, note]) => (
              <li key={label}>
                {ok ? (
                  <CircleCheck className="state-ok" aria-label="Sẵn sàng" />
                ) : (
                  <CircleDashed className="state-wait" aria-label="Chưa sẵn sàng" />
                )}
                <span>
                  {label}
                  <br />
                  <span className="meta">{note}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <Takes />
    </>
  )
}
