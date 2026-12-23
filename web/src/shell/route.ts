import { useEffect, useState } from 'react'

/** Hash route: "#/kho-giong?voice=vieneu-hai-dang" → { page: 'kho-giong', params }. */
export interface Route {
  page: string
  params: URLSearchParams
}
function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  let page = ''
  try {
    page = decodeURIComponent(path)
  } catch {
    // Malformed saved URLs fall back to the default page.
  }
  return {
    page,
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
export function replaceRoute(page: string, params: URLSearchParams) {
  const query = params.toString()
  history.replaceState(history.state, '', '#/' + encodeURIComponent(page) + (query ? '?' + query : ''))
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
export function go(page: string, params?: Record<string, string>) {
  const query = params ? new URLSearchParams(params).toString() : ''
  const previous = location.hash
  location.hash = '/' + encodeURIComponent(page) + (query ? '?' + query : '')
  if (
    previous &&
    previous !== location.hash &&
    (params?.['du-an'] || params?.ban || params?.shorts || params?.so)
  ) {
    history.replaceState({ workFrom: previous }, '')
  }
}
