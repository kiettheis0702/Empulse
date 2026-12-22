import { Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AudioLines, Sun, Moon } from 'lucide-react'
import { AudioPlayer, usePlayback } from './shared/Player'
import { useJobs } from './shared/jobs'
import { AppContext, go, useRoute } from './shell/app'
import { PAGES, findPage } from './shell/nav'
import './index.css'

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
})
function AppFrame() {
  const [light, toggle] = useState(() => localStorage.getItem('viv.theme') === 'light')
  const track = usePlayback((s) => s.track)
  const jobs = useJobs()
  const route = useRoute()
  const current = findPage(route.page)
  const Page = current.page
  const theme = light ? 'Chế độ tối' : 'Chế độ sáng'
  // Apply the theme before WaveSurfer reads the computed palette in its effect.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', !light)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--background').trim())
    localStorage.setItem('viv.theme', light ? 'light' : 'dark')
  }, [light])
  useEffect(() => {
    document.title = 'ViVoice Studio · ' + current.label
  }, [current])
  return (
    <AppContext.Provider value={{ jobs, light }}>
      <div className="frame flex flex-col">
        {current.id === 'tao-giong' && (
          <a className="skip" href="#script">
            Đến ô nhập lời
          </a>
        )}
        {current.id === 'tro-chuyen' && (
          <button className="skip" onClick={() => document.getElementById('chat-input')?.focus()}>
            Đến ô nhập tin nhắn
          </button>
        )}
        {jobs.offline && (
          <div role="alert" className="surface flex flex-wrap items-center justify-center gap-2 p-2 mx-2 mt-2">
            <span className="warn">Không kết nối được máy chủ ViVoice.</span>
            <button
              className="btn"
              onClick={() => client.refetchQueries({ type: 'active', predicate: (q) => q.state.status === 'error' })}
            >
              Thử lại
            </button>
          </div>
        )}
        <div className="workspace flex flex-1 min-h-0">
          <nav aria-label="Điều hướng">
            <AudioLines className="brand" aria-label="ViVoice" />
            {PAGES.filter((p) => !p.hidden && (p.enabled || p.fallback)).map((p) => {
              const Icon = p.icon
              return p.enabled ? (
                <button
                  key={p.id}
                  aria-label={p.label}
                  data-tip={p.label}
                  aria-current={p.id === current.id ? 'page' : undefined}
                  onClick={() => {
                    if (p.id !== current.id) go(p.id)
                    else if (p.id === 'tao-giong')
                      requestAnimationFrame(() => document.getElementById('script')?.focus())
                  }}
                >
                  <Icon />
                </button>
              ) : (
                <a
                  key={p.id}
                  href={p.fallback}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-tip={p.label}
                  aria-label={p.label}
                >
                  <Icon />
                </a>
              )
            })}
            <button className="theme" data-tip={theme} aria-label={theme} onClick={() => toggle(!light)}>
              {light ? <Moon /> : <Sun />}
            </button>
          </nav>
          <Suspense fallback={<p role="status">Đang mở {current.label.toLowerCase()}…</p>}>
            <Page />
          </Suspense>
        </div>
        {track && <AudioPlayer track={track} light={light} />}
      </div>
    </AppContext.Provider>
  )
}
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <AppFrame />
  </QueryClientProvider>,
)
