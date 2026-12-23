import { useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api'
import { FieldSelect } from '../../shared/FieldSelect'
import { Chooser, getSource, type Source } from '../../shared/work'
import { empty, type Shelf } from './model'

export function useShelf() {
  return (
    useQuery({
      queryKey: ['edit-shelf'],
      queryFn: async () => ({ ...empty, ...(await api<Shelf>('shelf')) }),
      retry: false,
    }).data ?? empty
  )
}
export function Pick({
  name,
  value,
  items,
  onChange,
}: {
  name: string
  value: string
  items: [string, string][]
  onChange: (x: string) => void
}) {
  return (
    <label>
      <span className="label">{name}</span>
      <FieldSelect className="wide" value={value} onChange={(e) => onChange(e.target.value)}>
        {items.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </FieldSelect>
    </label>
  )
}
export function FileChoice({
  accept = 'image/*,video/*',
  onPick,
  close,
}: {
  accept?: string
  onPick: (s: Source) => void
  close: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  async function select(source: Promise<Source>) {
    try {
      const s = await source
      if (s.missing || !accept.includes(s.kind)) throw Error('Chọn lại tệp')
      onPick(s)
      close()
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <input
        hidden
        type="file"
        ref={input}
        accept={accept}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file)
            void select(
              fetch('/v1/work/sources?name=' + encodeURIComponent(file.name), {
                method: 'POST',
                body: file,
              }).then(async (r) => {
                const data = await r.json()
                if (!r.ok) throw Error(data.detail)
                return data
              }),
            )
        }}
      />
      <Chooser
        onPick={(ref) => void select(getSource(ref))}
        onFile={() => input.current?.click()}
        onClose={close}
      />
    </>
  )
}
export function Music({
  shelf,
  value,
  change,
  allowNone = false,
  custom,
}: {
  shelf: Shelf
  value: string
  change: (v: string, s?: Source) => void
  allowNone?: boolean
  custom?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const items: [string, string][] = shelf.music.map((m) => ['music:' + m.file, m.name])
  if (allowNone) items.push(['', 'Không dùng nhạc'])
  if (custom && value && !value.startsWith('music:')) items.push([value, custom])
  items.push(['file', 'Chọn tệp…'])
  return (
    <>
      <Pick
        name="Nhạc nền"
        items={items}
        value={value}
        onChange={(v) => (v === 'file' ? input.current?.click() : change(v))}
      />
      <input
        hidden
        type="file"
        accept="audio/*"
        ref={input}
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (!f) return
          try {
            const r = await fetch('/v1/work/sources?name=' + encodeURIComponent(f.name), {
              method: 'POST',
              body: f,
            })
            const s = await r.json()
            if (!r.ok) throw Error(s.detail)
            change(s.ref, s)
            setError('')
          } catch (e) {
            setError((e as Error).message)
          }
        }}
      />
      {error && <span role="alert">{error}</span>}
    </>
  )
}
