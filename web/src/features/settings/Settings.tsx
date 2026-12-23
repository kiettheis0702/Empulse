import { Machine } from './Machine'
import { QueryFailure } from '../../shell/PageState'
import { joinMeta } from '../../shared/display'
import { useApp } from '../../shell/app'
import { Moon, Sun, Settings2 } from 'lucide-react'
import './Settings.css'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api'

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
  const { light, setLight } = useApp()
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
    <main className="page page-settings" aria-label="Cài đặt">
      <div className="grid max-w-3xl gap-6">
        <h1>Cài đặt</h1>
        <section className="surface padded setting-row">
          <div>
            <h3 className="item-title">Màu giao diện</h3>
            <p className="meta">Áp dụng ngay trên trình duyệt này.</p>
          </div>
          <div className="segments" role="group" aria-label="Màu giao diện">
            <button data-theme="dark" aria-pressed={!light} onClick={() => setLight(false)}>
              <Moon aria-hidden />
              Tối
            </button>
            <button data-theme="light" aria-pressed={light} onClick={() => setLight(true)}>
              <Sun aria-hidden />
              Sáng
            </button>
          </div>
        </section>
        {q.isPending && (
          <p className="surface padded meta flex items-center gap-3" role="status">
            <Settings2 aria-hidden className="text-(--faint)" />
            Đang đọc cài đặt…
          </p>
        )}
        {q.isError && <QueryFailure message={q.error.message} retry={() => q.refetch()} />}
        {data && !q.isError && (
          <>
            <section className="surface padded wrap-anywhere">
              <fieldset className="min-w-0" disabled={save.isPending}>
                <legend className="item-title">Giao diện mặc định</legend>
                <div className="flex gap-x-6 flex-wrap my-1">
                  {(['next', 'gradio'] as const).map((mode) => (
                    <label key={mode} className="inline-flex items-center gap-2 min-h-11 cursor-pointer">
                      <input
                        className="radio"
                        type="radio"
                        name="ui"
                        value={mode}
                        checked={(save.isPending ? save.variables : data.saved_ui) === mode}
                        onChange={() => save.mutate(mode)}
                      />
                      {names[mode]}
                    </label>
                  ))}
                </div>
                <p className="notice text-balance">Áp dụng khi mở lại ViVoice từ Studio Hub hoặc bằng lệnh ui.</p>
                {data.environment && (
                  <p className="warn">Biến VIVOICE_UI đang ưu tiên {names[data.ui]} trên máy chủ này.</p>
                )}
                <p role="status" className="meta mt-1 empty:hidden">
                  {save.isPending ? 'Đang lưu…' : save.isSuccess ? 'Đã lưu lựa chọn.' : ''}
                </p>
                {save.error && (
                  <p role="alert" className="warn">
                    {save.error.message}
                  </p>
                )}
              </fieldset>
            </section>
            <section className="surface padded wrap-anywhere">
              <h3 className="item-title mb-1">Dịch vụ trên máy</h3>
              <dl className="tabular-nums">
                {(
                  [
                    [
                      'Máy chủ hiện tại',
                      (data.service === 'online' ? 'Đang chạy' : 'Đang khởi động') + ' · ' + data.port,
                      data.service === 'online',
                    ],
                    ['Thư mục dữ liệu', data.data_root],
                    ['Cổng mặc định', 'Studio ' + data.ports.studio + ' · API ' + data.ports.serve],
                    ['Việc đang chờ', data.queue_length ?? 'Chưa xác định'],
                    [
                      'GPU',
                      holder ? joinMeta(holder.label, 'PID ' + holder.pid) : 'Chưa có tiến trình giữ khóa',
                    ],
                  ] as const
                ).map(([label, value, online]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd className="meta" data-online={online}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </>
        )}
        {data && !q.isError && <Machine />}
      </div>
    </main>
  )
}
