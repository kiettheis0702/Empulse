import { useState, useEffect, useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { AudioLines, Library, Sun, Moon, Mic } from 'lucide-react'
import { ProfileList } from './Profiles'
import { HistoryTable } from './History'
import { AudioPlayer, usePlayback } from './Player'
import { FloatingGenerateBox } from './Composer'
import { api, rankVoices, type Voice } from './api'
import { useJobs } from './jobs'
import './index.css'

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
})
function AppFrame() {
  const [light, toggle] = useState(() => localStorage.getItem('viv.theme') === 'light')
  const [history, showHistory] = useState(false)
  const [chosen, select] = useState(
    () => sessionStorage.getItem('viv.voice') ?? localStorage.getItem('viv.voice'),
  )
  const [text, write] = useState(() => sessionStorage.getItem('viv.draft') ?? '')
  const track = usePlayback((s) => s.track)
  const library = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
  })
  const voices = useMemo(() => rankVoices(library.data?.voices ?? []), [library.data])
  const selected =
    voices.find((v) => v.voice_id === chosen) ?? voices.find((v) => v.status !== 'retired')
  const jobs = useJobs()
  const theme = light ? 'Chế độ tối' : 'Chế độ sáng'
  useEffect(() => {
    document.documentElement.classList.toggle('dark', !light)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', light ? '#f5f5f4' : '#111112')
    localStorage.setItem('viv.theme', light ? 'light' : 'dark')
  }, [light])
  function edit(value: string) {
    write(value)
    sessionStorage.setItem('viv.draft', value)
  }
  function reuse(value: string) {
    edit(value)
    showHistory(false)
    requestAnimationFrame(() => document.getElementById('script')?.focus())
  }
  return (
    <div className="frame flex flex-col">
      <a className="skip" href="#script">
        Đến ô nhập lời
      </a>
      <div className="workspace flex flex-1 min-h-0">
        <nav aria-label="Điều hướng">
          <AudioLines className="brand" aria-label="ViVoice" />
          <button
            aria-label="Tạo giọng"
            data-tip="Tạo giọng"
            aria-current="page"
            onClick={() => {
              showHistory(false)
              requestAnimationFrame(() => document.getElementById('script')?.focus())
            }}
          >
            <Mic />
          </button>
          <a
            href="/bank"
            target="_blank"
            rel="noopener noreferrer"
            data-tip="Kho giọng"
            aria-label="Kho giọng"
          >
            <Library />
          </a>
          <button className="theme" data-tip={theme} aria-label={theme} onClick={() => toggle(!light)}>
            {light ? <Moon /> : <Sun />}
          </button>
        </nav>
        <div className="tabs">
          <button aria-pressed={!history} onClick={() => showHistory(false)}>
            Giọng đọc
          </button>
          <button aria-pressed={history} onClick={() => showHistory(true)}>
            Lịch sử
          </button>
        </div>
        <main
          className="grid grid-cols-1 lg:grid-cols-2 lg:gap-6 h-full min-h-0 min-w-0 flex-1 relative"
          data-history={history}
        >
          <section className="editor flex flex-col min-h-0 min-w-0 relative">
            <ProfileList
              voices={voices}
              selected={selected}
              choose={(v) => {
                select(v.voice_id)
                sessionStorage.setItem('viv.voice', v.voice_id)
                localStorage.setItem('viv.voice', v.voice_id)
              }}
              loading={library.isPending}
              error={library.error}
              retry={library.refetch}
            />
            <FloatingGenerateBox
              key={selected?.voice_id}
              voice={selected}
              jobs={jobs}
              text={text}
              edit={edit}
            />
          </section>
          <section className="history flex flex-col min-h-0 min-w-0">
            <HistoryTable voices={voices} jobs={jobs} reuse={reuse} />
          </section>
        </main>
      </div>
      {track && <AudioPlayer track={track} light={light} />}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <AppFrame />
  </QueryClientProvider>,
)
