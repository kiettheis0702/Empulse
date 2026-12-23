import { LookFilters, lookFilter } from '../../shared/work/LookFilters'
import { Fragment, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { go, replaceRoute, useRoute } from '../../shell/route'
import { api, normalize } from '../../shared/api'
import { Segments } from '../../shared/work'
import { Sounds, AddMusic, type Music, type Sound } from './Sounds'
import { Clips } from './Clips'
import lecture from '../../../../docs/mockups/studio/stills/lecture.jpg'
import './Shelf.css'

const tabs = [
  ['am-thanh', 'Âm thanh', 'sounds'],
  ['nhac', 'Nhạc nền', 'music'],
  ['phu-de', 'Phụ đề', 'captions'],
  ['mau', 'Màu', 'looks'],
  ['clip', 'Clip minh họa', 'clips'],
  ['mau-video', 'Mẫu video', 'templates'],
] as const

type Style = { id: string; name: string; note: string; matrix?: number[] }
type Template = {
  id: string
  name: string
  group: string
  description: string
}
type ShelfData = {
  counts: Record<string, number>
  sounds: Sound[]
  music: Music[]
  captions: Style[]
  looks: Style[]
  templates: Template[]
}
const phrase = 'Tia nắng song song'
const samples: Record<string, [CSSProperties, ReactNode]> = {
  'tiktok-pop': [
    {
      fontWeight: 800,
      WebkitTextStroke: '.5px #000',
      textShadow: '0 2px 6px #000',
    },
    <>
      Tia nắng <span style={{ color: '#ffd34d' }}>song song</span>
    </>,
  ],
  'neon-glow': [{ fontWeight: 700, textShadow: '0 0 12px #48c9ff,0 0 3px #48c9ff' }, phrase],
  hormozi: [
    {
      fontWeight: 900,
      textTransform: 'uppercase',
      textShadow: '0 2px 5px #000',
    },
    <span style={{ color: '#ffe14a' }}>Gấp 6 lần</span>,
  ],
  'empire-clean': [{ fontWeight: 600, textShadow: '0 1px 5px #000' }, 'Lực đẩy Ác-si-mét'],
  karaoke: [
    { fontWeight: 700, textShadow: '0 1px 5px #000' },
    <>
      <span style={{ color: '#ffb84a' }}>Tia nắng</span> song song
    </>,
  ],
  'dan-koe': [{ fontWeight: 300 }, 'ít chữ, thấm lâu'],
  'box-pill': [
    {
      fontWeight: 600,
      background: 'rgba(12,11,10,.78)',
      borderRadius: 8,
      padding: '4px 12px',
    },
    phrase,
  ],
}

function Styles({ rows, looks }: { rows: Style[]; looks: boolean }) {
  type Library = { items: { versions: { poster: string | null }[] }[] }
  const library = useQuery({
    queryKey: ['videos-library'],
    queryFn: () => api<Library>('videos-library'),
    enabled: false,
  })
  const poster = looks && library.data?.items?.flatMap((v) => v.versions).find((v) => v.poster)?.poster
  const [broken, setBroken] = useState('')
  const src = poster && poster !== broken ? poster : lecture
  return (
    <>
      {looks && <LookFilters looks={rows} />}
      {looks && (
        <p className="meta" style={{ marginBottom: 12 }}>
          Nửa trái là màu gốc, nửa phải là màu đã chỉnh.
        </p>
      )}
      <div className="tiles">
        {rows.map((row) => (
          <article className="tile" key={row.id}>
            {looks ? (
              <div className="still looks-ab">
                <img src={src} alt="" onError={() => setBroken(src)} />
                <img src={src} alt="" style={{ filter: lookFilter(row) }} />
              </div>
            ) : (
              <div className="still">
                <img src={src} alt="" style={{ filter: 'brightness(.6)' }} />
                <span className="sample" style={samples[row.id]?.[0]}>
                  {samples[row.id]?.[1]}
                </span>
              </div>
            )}
            <h3>{row.name}</h3>
            <p>{row.note}</p>
          </article>
        ))}
      </div>
    </>
  )
}

function Templates({ rows }: { rows: Template[] }) {
  const groups = new Map<string, Template[]>()
  for (const item of rows) {
    if (!groups.has(item.group)) groups.set(item.group, [])
    groups.get(item.group)!.push(item)
  }
  return Array.from(groups, ([group, list]) => (
    <Fragment key={group}>
      <h2>{group}</h2>
      {list.map((t) => (
        <div key={t.id} className="style-row">
          <strong>{t.name}</strong>
          <p className="wrap-anywhere">{t.description}</p>
          <button className="btn quiet" onClick={() => go('dung-moi', { 'mau-video': t.id })}>
            Dựng theo mẫu
          </button>
        </div>
      ))}
    </Fragment>
  ))
}

export default function Shelf() {
  const { params } = useRoute()
  const input = useRef<HTMLInputElement>(null)
  const tab = tabs.find(([id]) => id === params.get('loai'))?.[0] ?? 'am-thanh'
  const query = params.get('tim') ?? ''
  const term = normalize(query)
  const q = useQuery({
    queryKey: ['shelf'],
    queryFn: () => api<ShelfData>('shelf'),
  })
  const data = q.data
  const cats = [...new Set(data?.sounds?.map((s) => s.category))]
  const group = cats.find((c) => c === params.get('nhom')) ?? ''
  function update(next: string, search = '', category = '') {
    const p = new URLSearchParams({ loai: next })
    if (search) p.set('tim', search)
    if (category) p.set('nhom', category)
    replaceRoute('kho-mau', p)
  }
  const empty = (
    <div className="library-empty" role="status">
      <Search />
      <h2>Không có mẫu khớp</h2>
      <p className="meta">Thử từ khác hoặc bỏ bớt bộ lọc.</p>
      <button
        className="btn"
        onClick={() => {
          update(tab)
          input.current?.focus()
        }}
      >
        Xóa bộ lọc
      </button>
    </div>
  )
  function matches(...values: string[]) {
    return normalize(values.join(' ')).includes(term)
  }
  function content(d: ShelfData) {
    switch (tab) {
      case 'clip':
        return <Clips search={term} empty={empty} />
      case 'mau-video': {
        const rows = d.templates.filter((t) => matches(t.name, t.group, t.description, t.id))
        return rows.length ? <Templates rows={rows} /> : empty
      }
      case 'phu-de':
      case 'mau': {
        const looks = tab === 'mau'
        const rows = (looks ? d.looks.slice(1) : d.captions).filter((t) => matches(t.name, t.note, t.id))
        return rows.length ? <Styles looks={looks} rows={rows} /> : empty
      }
      case 'nhac': {
        const rows = d.music.filter((t) => matches(t.name, t.file))
        return (
          <>
            {rows.length ? <Sounds key={term} rows={rows} /> : empty}
            <AddMusic onAdded={() => update(tab)} />
          </>
        )
      }
      case 'am-thanh': {
        const rows = d.sounds.filter(
          (t) => (!group || group === t.category) && matches(t.name, t.use, t.category, t.id),
        )
        return (
          <>
            <div className="status-filter" role="group" aria-label="Loại âm thanh">
              {['', ...cats].map((cat) => (
                <button key={cat} aria-pressed={cat === group} onClick={() => update(tab, query, cat)}>
                  {cat || 'Tất cả'}
                </button>
              ))}
            </div>
            {rows.length ? <Sounds key={term + group} rows={rows} /> : empty}
          </>
        )
      }
    }
  }
  return (
    <main className="work" aria-label="Kho mẫu">
      <div className="shelf-bar">
        <Segments
          label="Loại"
          items={tabs.map(([id, label, key]) => [
            id,
            <>
              {label} <span>{data?.counts?.[key]}</span>
            </>,
          ])}
          value={tab}
          onChange={(v) => update(v)}
        />
        <label className="search">
          <Search />
          <input
            ref={input}
            type="search"
            aria-label="Tìm trong kho mẫu"
            placeholder="Tìm…"
            value={query}
            onChange={(e) => update(tab, e.target.value, group)}
          />
        </label>
      </div>
      <div className="shelf" key={tab}>
        {q.isPending && (
          <p className="meta" role="status">
            Đang đọc kho mẫu…
          </p>
        )}
        {q.error && (
          <p className="warn" role="alert">
            {q.error.message}{' '}
            <button className="btn quiet" onClick={() => q.refetch()}>
              Thử lại
            </button>
          </p>
        )}
        {data?.counts && content(data)}
      </div>
    </main>
  )
}
