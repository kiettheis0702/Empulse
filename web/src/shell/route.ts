import { useEffect, useState } from 'react'

/** Hash route: "#/kho-giong?voice=vieneu-hai-dang" → { page: 'kho-giong', params }. */
export interface Route {
  page: string
  params: URLSearchParams
}
function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  return {
    page: decodeURIComponent(path || ''),
    params: new URLSearchParams(query),
  }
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
