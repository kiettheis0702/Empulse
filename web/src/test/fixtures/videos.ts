import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Video, Version } from '../../features/video/api'

export const mockRoot = resolve('../docs/mockups/studio')
type Row = Omit<Video, 'updated' | 'slug' | 'building' | 'aspect' | 'versions'> & {
  versions: (Pick<Version, 'name' | 'kind' | 'width' | 'height' | 'duration'> & {
    size: number
    date: string
    srt: boolean
  })[]
}
const rows: Row[] = JSON.parse(
  readFileSync(resolve(mockRoot, 'data.js'), 'utf8').split('window.VIDEOS = ')[1],
)
export function library(state = '') {
  const items: Video[] = rows.map((row) => {
    const versions = row.versions.map(({ date, size, srt, ...rest }, i) => {
      const [day, month, year, hour, minute] = date.split(/[/ :]/).map(Number)
      const id = Buffer.from(row.key + '-' + i).toString('hex')
      const url = '/v1/videos-library/media/' + id
      return {
        ...rest,
        id,
        url,
        updated: new Date(year, month - 1, day, hour, minute).getTime() / 1000,
        size_mb: size,
        srt: srt ? url + '/srt' : null,
        poster: url + '/poster',
      }
    })
    return {
      ...row,
      versions,
      slug: row.key,
      aspect: null,
      building: state === 'building' && row.key === 'mai-httd',
      updated: versions[0]?.updated ?? null,
    }
  })
  return {
    items: ['loading', 'empty', 'error'].includes(state) ? [] : items,
    refreshing: state === 'loading',
    error:
      state === 'error'
        ? 'Thư mục output đang bị chương trình khác giữ. Đóng chương trình đó rồi thử lại.'
        : null,
  }
}
