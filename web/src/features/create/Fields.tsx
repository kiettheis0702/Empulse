import { useQuery } from '@tanstack/react-query'
import { api, shortName, type Voice } from '../../shared/api'
import { FieldSelect } from '../../shared/FieldSelect'

export function useVoices() {
  const q = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
  })
  return (
    q.data?.voices?.filter((v) => v.status !== 'retired' && ['vieneu', 'voxcpm2'].includes(v.engine_default)) ?? []
  )
}
export function VoiceField({ voice, onChange }: { voice: string; onChange: (v: string) => void }) {
  const list = useVoices()
  return (
    <label>
      <span className="label">Giọng đọc</span>
      <FieldSelect className="wide" value={voice} onChange={(e) => onChange(e.target.value)}>
        {list.map((v) => (
          <option key={v.voice_id} value={v.voice_id}>
            {shortName(v)}
          </option>
        ))}
        {voice && !list.some((v) => v.voice_id === voice) && <option value={voice}>{voice}</option>}
        <option value="">Chưa cần giọng</option>
      </FieldSelect>
    </label>
  )
}
export function Duration({
  value,
  onChange,
  goal = false,
}: {
  value: number
  onChange: (n: number) => void
  goal?: boolean
}) {
  return (
    <label>
      <span className="label">{goal ? 'Thời lượng mong muốn' : 'Thời lượng'}</span>
      <FieldSelect className="wide" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {[...new Set([30, 45, 60, 90, value])].filter(Boolean).map((v) => (
          <option key={v} value={v}>
            Khoảng {v} giây
          </option>
        ))}
        <option value={0}>Theo độ dài nội dung</option>
      </FieldSelect>
    </label>
  )
}
