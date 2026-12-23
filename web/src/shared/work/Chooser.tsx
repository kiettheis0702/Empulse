import { useLayoutEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, Upload, X } from 'lucide-react'
import { api, normalize } from '../api'
import { Segments } from './Controls'
import { facts, type Source } from './api'
import './Chooser.css'

type Item = Pick<Source, 'ref' | 'duration' | 'width' | 'height' | 'poster' | 'name'>
type Library = {
  items: { title: string; versions: (Omit<Item, 'ref'> & { id: string })[] }[]
  refreshing: boolean
  error: string | null
}
export function Chooser({
  onClose,
  onPick,
  onFile,
}: {
  onClose: () => void
  onPick: (ref: string) => void
  onFile: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [where, setWhere] = useState('video')
  const [search, setSearch] = useState('')
  const [selection, setSelection] = useState('')
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  const library = useQuery({
    queryKey: ['videos-library'],
    queryFn: () => api<Library>('videos-library'),
    enabled: where === 'video',
    refetchInterval: (q) => (q.state.data?.refreshing ? 3000 : false),
  })
  const clips = useQuery({
    queryKey: ['shelf', 'clips'],
    queryFn: () => api<{ items: Source[] }>('shelf/clips'),
    enabled: where === 'clip',
  })
  const items: Item[] =
    where === 'clip'
      ? (clips.data?.items ?? [])
      : (library.data?.items ?? []).flatMap((v) => {
          const x = v.versions[0]
          return x ? [{ ...x, ref: 'video:' + x.id, name: v.title }] : []
        })
  const matches = items.filter((x) => normalize(x.name).includes(normalize(search)))
  const selected = matches.some((x) => x.ref === selection)
  const loading = where === 'clip' ? clips.isPending : library.isPending || library.data?.refreshing
  return (
    <dialog className="chooser" ref={dialog} onCancel={onClose} aria-labelledby="chooser-title">
      <header>
        <h2 id="chooser-title">Chọn tệp</h2>
        <button type="button" className="icon-btn" title="Đóng" aria-label="Đóng" onClick={onClose}>
          <X />
        </button>
      </header>
      <div className="chooser-bar">
        <Segments
          items={[
            ['video', 'Kho video'],
            ['clip', 'Clip minh họa'],
          ]}
          value={where}
          onChange={(v) => {
            setSelection('')
            setWhere(v)
          }}
          label="Chọn từ"
        />
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Tìm tệp"
            placeholder="Tìm…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <button type="button" className="btn quiet" onClick={onFile}>
          <Upload />
          Tệp trên máy
        </button>
      </div>
      <div className="chooser-body">
        <div className="video-grid">
          {matches.map((x) => (
            <button
              type="button"
              className="video-card"
              key={x.ref}
              aria-pressed={x.ref === selection}
              onClick={() => setSelection(x.ref)}
            >
              <span className="video-thumb">{x.poster && <img src={x.poster} alt="" loading="lazy" />}</span>
              <span className="video-name" title={x.name}>
                {x.name}
              </span>
              <span className="meta">{facts({ ...x, size: null })}</span>
            </button>
          ))}
        </div>
        {!matches.length && (
          <p className="meta" role="status">
            {loading
              ? 'Đang đọc'
              : search
                ? 'Không tìm thấy'
                : where === 'clip'
                  ? 'Chưa có clip nào'
                  : library.data?.error || library.error?.message || 'Chưa có video nào'}
          </p>
        )}
      </div>
      <footer className="chooser-foot">
        <button type="button" className="btn quiet" onClick={onClose}>
          Hủy
        </button>
        <button type="button" className="btn-primary" disabled={!selected} onClick={() => onPick(selection)}>
          Dùng tệp này
        </button>
      </footer>
    </dialog>
  )
}
