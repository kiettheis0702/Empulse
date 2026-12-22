import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import { AppFrame } from './shell/AppFrame'

const client = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      networkMode: 'always',
    },
    mutations: { networkMode: 'always' },
  },
})
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <AppFrame />
  </QueryClientProvider>,
)
