import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'

type Mode = 'next' | 'gradio'
interface Settings {
  ui: Mode
  saved_ui: Mode
  environment: boolean
  data_root: string
  port: number
  ports: { ui: number; serve: number; studio: number }
  service: 'online' | 'starting'
  gpu_holder: { label: string; pid: number } | null
  queue_length: number | null
}
const names = { next: 'ViVoice Studio', gradio: 'Gradio' }
export default function SettingsPage() {
  const cache = useQueryClient()
  const q = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<Settings>('settings'),
    refetchInterval: 5000,
  })
  const save = useMutation({
    mutationFn: (ui: Mode) => api<Settings>('settings', { ui }),
    onMutate: () => cache.cancelQueries({ queryKey: ['settings'] }),
    onSuccess: (data) => cache.setQueryData(['settings'], data),
  })
  const data = q.data
  const holder = data?.gpu_holder
  return (
    <main className="page" aria-label="Cài đặt">
      <h1>Cài đặt</h1>
      {q.isPending && <p role="status">Đang đọc cài đặt…</p>}
      {q.isError && (
        <p className="warn" role="alert">
          {q.error.message}{' '}
          <button className="tool" onClick={() => q.refetch()}>
            Thử lại
          </button>
        </p>
      )}
      {data && !q.isError && (
        <div className="max-w-2xl">
          <fieldset className="mt-6 min-w-0" disabled={save.isPending}>
            <legend className="font-semibold text-base">Giao diện khi mở cổng {data.ports.ui}</legend>
            <div className="flex gap-x-6 flex-wrap">
              {(['next', 'gradio'] as const).map((mode) => (
                <label
                  key={mode}
                  className="inline-flex items-center gap-2 min-h-11 cursor-pointer hover:text-(--accent)"
                >
                  <input
                    type="radio"
                    name="ui"
                    value={mode}
                    className="accent-(--accent)"
                    checked={(save.isPending ? save.variables : data.saved_ui) === mode}
                    onChange={() => save.mutate(mode)}
                  />
                  {names[mode]}
                </label>
              ))}
            </div>
            <p className="notice">Lựa chọn áp dụng khi mở lại ViVoice từ Studio Hub hoặc lệnh ui.</p>
            {data.environment && (
              <p className="warn">Biến VIVOICE_UI đang ưu tiên {names[data.ui]} trên máy chủ này.</p>
            )}
            <p role="status" className="accent min-h-6 mt-1">
              {save.isPending ? 'Đang lưu…' : save.isSuccess ? 'Đã lưu lựa chọn.' : ''}
            </p>
            {save.error && (
              <p role="alert" className="warn">
                {save.error.message}
              </p>
            )}
          </fieldset>
          <h2 className="mt-5 mb-2">Dịch vụ trên máy</h2>
          <dl className="tabular-nums">
            {[
              [
                'Máy chủ hiện tại',
                (data.service === 'online' ? 'Đang chạy' : 'Đang khởi động') + ' · ' + data.port,
              ],
              ['Thư mục dữ liệu', data.data_root],
              ['Cổng mặc định', 'Studio ' + data.ports.studio + ' · API ' + data.ports.serve],
              ['Việc đang chờ', data.queue_length ?? 'Chưa xác định'],
              ['GPU', holder ? holder.label + ' · PID ' + holder.pid : 'Chưa có tiến trình giữ khóa'],
            ].map(([label, value]) => (
              <div
                key={label}
                className="border-b border-(--border) py-3 flex flex-wrap gap-2 justify-between"
              >
                <dt className="text-(--muted)">{label}</dt>
                <dd className="wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </main>
  )
}
