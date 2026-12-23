import { createContext, useContext } from 'react'
import type { Jobs } from '../shared/jobs'

export type ChatStart = { title?: string; slug?: string | null; text: string }

/** State every page may use. Voices come from the react-query cache key ['voices']. */
export interface App {
  startChat: (input: ChatStart) => Promise<void>
  jobs: Jobs
  light: boolean
  setLight: (light: boolean) => void
}
export const AppContext = createContext<App | null>(null)
export function useApp(): App {
  const app = useContext(AppContext)
  if (!app) throw new Error('useApp() ngoài AppFrame')
  return app
}

export function savedVoice() {
  return sessionStorage.getItem('viv.voice') ?? localStorage.getItem('viv.voice')
}
