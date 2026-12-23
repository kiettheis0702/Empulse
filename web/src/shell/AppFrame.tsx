import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AudioLines, Sun, Moon } from 'lucide-react'
import { AudioPlayer, usePlayback } from '../shared/Player'
import { useJobs } from '../shared/jobs'
import { api } from '../shared/api'
import { AppContext, type ChatStart } from './app'
import { go, useRoute } from './route'
import { NAV, findPage, groupOf } from './nav'
import { startVideoChat, conversationsKey } from '../features/chat/drafts'
import type { Conversation } from '../features/chat/api/chat'
import { useBuilding } from '../features/video/api'
import { PageTabs } from './PageTabs'
import './shell.css'
import '../shared/work/work.css'
import '../features/create/Start.css'
import '../features/video/Videos.css'

export function AppFrame() {
  const [light, toggle] = useState(() => localStorage.getItem('viv.theme') === 'light')
  const track = usePlayback((s) => s.track)
  const jobs = useJobs()
  const route = useRoute()
  useEffect(() => {
    if (route.page !== 'tro-chuyen') return
    const pending = sessionStorage.getItem('create.chat')
    if (!pending) return
    const { slug, id, base } = JSON.parse(pending)
    if (!id || route.params.get('id') !== id) return
    let stopped = false
    const timer = setInterval(async () => {
      if (document.hidden) return
      const data = await api<{ base: string; busy: boolean }>('create/sessions/' + slug).catch(() => null)
      if (!stopped && data && !data.busy && data.base !== base) {
        sessionStorage.removeItem('create.chat')
        go('dung-moi', { 'du-an': slug })
      }
    }, 3000)
    return () => {
      stopped = true
      clearInterval(timer)
    }
  }, [route])
  const current = findPage(route.page)
  const client = useQueryClient()
  async function startChat({ title, slug, text }: ChatStart) {
    const prefix = title ? '“' + title + '”' + (slug ? ' (projects/' + slug + ')' : '') + ': ' + text : text
    const row = await startVideoChat(prefix)
    client.setQueryData<Conversation[]>(conversationsKey, (old) => [
      row,
      ...(old ?? []).filter((c) => c.id !== row.id),
    ])
    go('tro-chuyen', { id: row.id, compose: '1' })
  }
  const building = useBuilding(current.id === 'video')
  const group = groupOf(current.id)
  const remembered = useRef<Record<string, string>>({})
  useLayoutEffect(() => {
    if (group.pages.includes(current)) remembered.current[group.id] = current.id
  }, [group, current])
  const Page = current.page
  const theme = light ? 'Chế độ tối' : 'Chế độ sáng'
  // Apply the theme before WaveSurfer reads the computed palette in its effect.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', !light)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        getComputedStyle(document.documentElement).getPropertyValue('--background').trim(),
      )
    localStorage.setItem('viv.theme', light ? 'light' : 'dark')
  }, [light])
  useEffect(() => {
    document.title = 'ViVoice Studio · ' + current.label
  }, [current])
  return (
    <AppContext.Provider value={{ startChat, jobs, light, setLight: toggle }}>
      <div className="frame flex flex-col">
        {current.id === 'tao-giong' && (
          <button className="skip" onClick={() => document.getElementById('script')?.focus()}>
            Đến ô nhập lời
          </button>
        )}
        {current.id === 'tro-chuyen' && (
          <button className="skip" onClick={() => document.getElementById('chat-input')?.focus()}>
            Đến ô nhập tin nhắn
          </button>
        )}
        {jobs.offline && (
          <div
            role="alert"
            className="surface flex flex-wrap items-center justify-center gap-2 p-2 mx-2 mt-2"
          >
            <span className="warn">Không kết nối được máy chủ ViVoice.</span>
            <button
              className="btn"
              onClick={() =>
                client.refetchQueries({
                  type: 'active',
                  predicate: (q) => q.state.status === 'error',
                })
              }
            >
              Thử lại
            </button>
          </div>
        )}
        <div className="workspace flex flex-1 min-h-0">
          <nav className="rail" aria-label="Điều hướng">
            <AudioLines className="brand" aria-hidden />
            {NAV.map(({ id, icon: Icon, label, pages }) => (
              <button
                key={id}
                className="rail-item"
                data-group={id}
                data-busy={id === 'video' && building > 0}
                aria-label={
                  id === 'video' && building ? 'Video, đang dựng ' + building + ' video' : undefined
                }
                aria-current={id === group.id ? 'page' : undefined}
                onClick={() => go(remembered.current[id] ?? pages[0].id)}
              >
                <Icon aria-hidden />
                {label}
              </button>
            ))}
            <button className="theme" title={theme} aria-label={theme} onClick={() => toggle(!light)}>
              {light ? <Moon aria-hidden /> : <Sun aria-hidden />}
            </button>
          </nav>
          <div className="stack">
            {!current.focused?.(route.params) && <PageTabs group={group} current={current.id} />}
            <Suspense fallback={<p role="status">Đang mở {current.label.toLowerCase()}…</p>}>
              <Page />
            </Suspense>
          </div>
        </div>
        {track && <AudioPlayer track={track} light={light} />}
      </div>
    </AppContext.Provider>
  )
}
