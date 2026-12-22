import { createContext, useContext, useEffect, useState } from 'react'
import type { Jobs } from '../shared/jobs'

/** State every page may use. Voices come from the react-query cache key ['voices']. */
export interface App {
  jobs: Jobs
  light: boolean
}
export const AppContext = createContext<App | null>(null)
export function useApp(): App {
  const app = useContext(AppContext)
  if (!app) throw new Error('useApp() ngoài AppFrame')
  return app
}

/** Hash route: "#/kho-giong?voice=vieneu-hai-dang" → { page: 'kho-giong', params }. */
export interface Route {
  page: string
  params: URLSearchParams
}
function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  return { page: decodeURIComponent(path || ''), params: new URLSearchParams(query) }
}
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash))
  useEffect(() => {
    const update = () => setRoute(parse(location.hash))
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  return route
}
export function go(page: string, params?: Record<string, string>) {
  const query = params ? new URLSearchParams(params).toString() : ''
  location.hash = '/' + encodeURIComponent(page) + (query ? '?' + query : '')
}

export function savedVoice() {
  return sessionStorage.getItem('viv.voice') ?? localStorage.getItem('viv.voice')
}
