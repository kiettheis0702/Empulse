import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Scissors } from 'lucide-react'
import { go, replaceRoute, useRoute } from '../../shell/route'
import { api } from '../../shared/api'
import { FieldSelect } from '../../shared/FieldSelect'
import { SourcePicker, getSource, type Job, type Source } from '../../shared/work'
import './Shorts.css'

export default function ShortsStart() {
  const { params } = useRoute()
  const ref = params.get('tep')
  const [local, choose] = useState<Source | null>(null)
  const source = useQuery({
    queryKey: ['source', ref],
    queryFn: () => getSource(ref!),
    enabled: !!ref,
  })
  const value = ref ? (source.data ?? null) : local
  const [topic, query] = useState('')
  const [length, setLength] = useState(30)
  const [count, setCount] = useState(5)
  const [busy, setBusy] = useState(false)
  const [issue, error] = useState('')
  const off = !value || value.missing || busy
  async function start() {
    if (off) return
    setBusy(true)
    try {
      const job = await api<Job>('edit/shorts', {
        source: value.ref,
        topic,
        length,
        count,
      })
      go('bien-tap', { shorts: job.owner.slice(7) })
    } catch (e) {
      error((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <>
      <h1>Cắt Shorts từ video nào?</h1>
      <SourcePicker
        value={value}
        storageKey="fetch:shorts"
        onChange={(s) => {
          if (ref) {
            const next = new URLSearchParams(params)
            next.delete('tep')
            replaceRoute('bien-tap', next)
          }
          choose(s)
          error('')
        }}
      />
      {(issue || source.error) && <p role="alert">{issue || source.error?.message}</p>}
      <label>
        <span className="label">Muốn tìm đoạn nói về gì? Để trống nếu muốn tìm mọi đoạn hay</span>
        <input
          className="field wide"
          placeholder="Ví dụ: cách nhận ra tam giác đồng dạng"
          disabled={off}
          value={topic}
          maxLength={500}
          onChange={(e) => query(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void start()
          }}
        />
      </label>
      <div className="start-fields">
        <label>
          <span className="label">Độ dài mỗi đoạn</span>
          <FieldSelect className="wide" value={length} onChange={(e) => setLength(+e.target.value)}>
            {[
              [15, 30],
              [30, 60],
              [60, 90],
            ].map(([a, b]) => (
              <option key={a} value={a}>
                {a}–{b} giây
              </option>
            ))}
          </FieldSelect>
        </label>
        <label>
          <span className="label">Số đoạn gợi ý</span>
          <FieldSelect className="wide" value={count} onChange={(e) => setCount(+e.target.value)}>
            {[3, 5, 8].map((n) => (
              <option key={n} value={n}>
                {n} đoạn
              </option>
            ))}
          </FieldSelect>
        </label>
      </div>
      <div className="start-actions">
        <button className="btn-primary" disabled={off} onClick={start}>
          <Scissors />
          Tìm đoạn hay
        </button>
        <span className="meta">Chép lời một lần, các lần tìm sau không phải chờ lại.</span>
      </div>
    </>
  )
}
