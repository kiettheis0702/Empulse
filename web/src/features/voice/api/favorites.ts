import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../shared/api'

type Favorites = { history_ids: string[] }
const key = ['favorites']

export function useFavorites() {
  const client = useQueryClient()
  const list = useQuery({ queryKey: key, queryFn: () => api<Favorites>('favorites') })
  const toggle = useMutation({
    mutationFn: async (id: string) => {
      const remove = list.data?.history_ids.includes(id)
      const response = await fetch('/v1/favorites/' + encodeURIComponent(id), {
        method: remove ? 'DELETE' : 'PUT',
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error()
      const result: Favorites = await response.json()
      if (result.history_ids.includes(id) === remove) throw new Error()
      return result
    },
    onSuccess: (data) => client.setQueryData(key, data),
    onError: () => client.invalidateQueries({ queryKey: key }),
  })
  return { list, toggle }
}
