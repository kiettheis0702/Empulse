import { LoadFailure } from '../../shell/PageState'
import { useApp } from '../../shell/app'
import './Models.css'
import { useQuery } from '@tanstack/react-query'
import { Box, CircleAlert, RefreshCw } from 'lucide-react'
import { api } from '../../shared/api'
import { type Inventory, number } from './api/tools'

const status = {
  loaded: 'Đã nạp',
  yes: 'Đạt kiểm tra sơ bộ',
  no: 'Chưa thể nạp',
  unknown: 'Chưa xác định',
}
const statusClass = { loaded: 'chip success', yes: 'chip success', no: 'chip warn', unknown: 'chip' }
const languages = new Intl.DisplayNames(['vi'], { type: 'language' })

export default function Models() {
  const { jobs } = useApp()
  const q = useQuery({ queryKey: ['models'], queryFn: () => api<Inventory>('models') })
  const r = q.data?.resources
  return (
    <main className="page page-models">
      <div className="max-w-[1200px] grid gap-6 wrap-anywhere">
        <div className="model-header">
          <h2 className="sr-only">Mô hình</h2>
          {r && (
            <div className="meta flex gap-x-6 gap-y-1 flex-wrap">
              <p>
                RAM trống{' '}
                <span>
                  {number(r.ram_free_gb)} / {number(r.ram_total_gb)} GiB
                </span>
              </p>
              <p>
                VRAM trống{' '}
                <span>
                  {r.vram_free_gb == null || r.vram_total_gb == null
                    ? 'Chưa đo được'
                    : number(r.vram_free_gb) + ' / ' + number(r.vram_total_gb) + ' GiB'}
                </span>
              </p>
            </div>
          )}
          <button className="btn" disabled={q.isFetching} onClick={() => q.refetch()}>
            <RefreshCw aria-hidden className={q.isFetching ? 'animate-spin' : ''} />
            {q.isFetching ? 'Đang kiểm tra…' : 'Kiểm tra lại'}
          </button>
        </div>
        {q.isError && jobs.offline ? (
          <LoadFailure />
        ) : q.isError && (
          <div role="alert" className="surface padded flex items-center gap-3">
            <CircleAlert aria-hidden className="text-(--faint)" />
            <p className="warn">
              {q.error.message} {r && 'Đang hiển thị lần kiểm tra trước.'}
            </p>
          </div>
        )}
        {q.isPending && (
          <p className="surface padded meta flex items-center gap-3" role="status">
            <Box aria-hidden className="text-(--faint)" />
            Đang kiểm tra tệp và thư viện trên máy…
          </p>
        )}
        {q.data && (
          <>
            <div className="grid lg:grid-cols-2 gap-3 empty:hidden">
              {q.data.models.map((m) => (
                <section key={m.id} className="surface padded">
                  <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
                    <h3 className="item-title">{m.label}</h3>
                    <span className={statusClass[m.loadable]} data-status={m.loadable}>
                      {status[m.loadable]}
                    </span>
                  </div>
                  <p className="meta mb-3">{m.reason}</p>
                  <table aria-label={m.label}>
                    <tbody>
                      <tr>
                        <th scope="row">Cấu hình</th>
                        <td>{m.configured ? 'Đã có' : 'Chưa có'}</td>
                      </tr>
                      <tr>
                        <th scope="row">Tệp cục bộ</th>
                        <td>{m.files_present ? 'Đầy đủ' : 'Còn thiếu'}</td>
                      </tr>
                      <tr>
                        <th scope="row">Ngôn ngữ trong Studio</th>
                        <td>{m.languages.map((l) => languages.of(l)).join(', ')}</td>
                      </tr>
                      <tr>
                        <th scope="row">Chỉ dẫn cách đọc</th>
                        <td>{m.supports_instructions ? 'Có' : 'Không'}</td>
                      </tr>
                      <tr>
                        <th scope="row">Bộ nhớ dự kiến</th>
                        <td>
                          {number(m.ram_required_gb)} GiB RAM · {number(m.vram_required_gb)} GiB VRAM
                        </td>
                      </tr>
                      <tr>
                        <th scope="row">Bộ nhớ cho lần chạy mới</th>
                        <td className={m.resources_ok === false ? 'warn' : ''}>
                          {m.resources_ok == null
                            ? 'Chưa đo được'
                            : m.resources_ok
                              ? 'Đủ theo ước tính'
                              : 'Chưa đủ'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <p className="mt-4">{m.voice_conditions}</p>
                </section>
              ))}
            </div>
            {!q.data.models.length && (
              <p className="surface padded meta flex items-center gap-3">
                <Box aria-hidden className="text-(--faint)" />
                Chưa có mô hình nào trong danh sách.
              </p>
            )}
            <p className="notice">{q.data.rights_notice}</p>
          </>
        )}
      </div>
    </main>
  )
}
