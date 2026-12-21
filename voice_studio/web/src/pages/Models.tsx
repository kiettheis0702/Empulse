import { useQuery } from '@tanstack/react-query'
import { RefreshCw } from 'lucide-react'
import { api } from '../api'
import { type Inventory, number } from '../api/tools'

const status = {
  loaded: 'Đã nạp',
  yes: 'Đạt kiểm tra sơ bộ',
  no: 'Chưa thể nạp',
  unknown: 'Chưa xác định',
}
const languages = new Intl.DisplayNames(['vi'], { type: 'language' })

export default function Models() {
  const q = useQuery({ queryKey: ['models'], queryFn: () => api<Inventory>('models') })
  const r = q.data?.resources
  return (
    <main className="page">
      <div className="flex items-center gap-2 flex-wrap mb-5">
        <h1>Mô hình</h1>
        <button className="tool" disabled={q.isFetching} onClick={() => q.refetch()}>
          <RefreshCw aria-hidden className={q.isFetching ? 'animate-spin' : ''} />
          {q.isFetching ? 'Đang kiểm tra…' : 'Kiểm tra lại'}
        </button>
      </div>
      {q.isError && (
        <p role="alert" className="warn">
          {q.error.message} {r && 'Đang hiển thị lần kiểm tra trước.'}
        </p>
      )}
      {q.isPending && <p role="status">Đang kiểm tra tệp và thư viện trên máy…</p>}
      {r && (
        <div className="flex gap-x-8 gap-y-2 flex-wrap py-4 border-y border-(--border)">
          <p>
            RAM trống{' '}
            <strong>
              {number(r.ram_free_gb)} / {number(r.ram_total_gb)} GiB
            </strong>
          </p>
          <p>
            VRAM trống{' '}
            <strong>
              {r.vram_free_gb == null || r.vram_total_gb == null
                ? 'Chưa đo được'
                : number(r.vram_free_gb) + ' / ' + number(r.vram_total_gb) + ' GiB'}
            </strong>
          </p>
        </div>
      )}
      {q.data && (
        <>
          <div className="grid md:grid-cols-2 gap-x-10 max-w-6xl">
            {q.data.models.map((m) => (
              <section key={m.id} className="my-6 min-w-0">
                <div className="flex items-baseline gap-3 flex-wrap mb-2">
                  <h2>{m.label}</h2>
                  <strong className={m.loadable === 'no' ? 'warn' : 'accent'}>
                    {status[m.loadable]}
                  </strong>
                </div>
                <p className="notice min-h-12">{m.reason}</p>
                <table
                  aria-label={m.label}
                  className="w-full text-left [&_tr]:border-b [&_tr]:border-(--border) [&_th]:font-normal [&_th]:py-3 [&_td]:text-right [&_td]:pl-3"
                >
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
                <p className="mt-4 leading-relaxed">{m.voice_conditions}</p>
              </section>
            ))}
          </div>
          {!q.data.models.length && <p className="my-6">Chưa có mô hình nào trong danh sách.</p>}
          <p className="notice">{q.data.rights_notice}</p>
        </>
      )}
    </main>
  )
}
