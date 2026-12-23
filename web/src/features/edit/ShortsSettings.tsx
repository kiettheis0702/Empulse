import type { RefObject } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api'
import { FieldSelect } from '../../shared/FieldSelect'
import { LookFilters, lookFilter } from '../../shared/work/LookFilters'
import type { Clip } from './ShortsModel'

const modes = [
  ['auto_focus', 'Bám mặt người nói'],
  ['manual_focus', 'Giữ khung tôi chọn'],
  ['keep_board_blur', 'Cả bảng, nền mờ'],
  ['split_board', 'Bảng ở trên, người ở dưới'],
]
type Choice = { id: string; name: string; matrix?: number[] }
type Shelf = { looks: Choice[]; captions: Choice[] }

export default function Settings({
  current,
  source,
  preview,
  locked,
  edit,
  open,
}: {
  current: Clip
  source: string
  preview: RefObject<HTMLCanvasElement>
  locked: boolean
  edit: (c: Clip, fields: Partial<Clip>) => void
  open: () => void
}) {
  const shelf = useQuery({
    queryKey: ['shelf'],
    queryFn: () => api<Shelf>('shelf'),
    retry: false,
  })
  const look = shelf.data?.looks?.find((x) => x.id === current?.lut)
  function pick(label: string, key: 'caption_style' | 'lut' | 'framing_mode', choices: Choice[]) {
    return (
      <label>
        <span className="label">{label}</span>
        <FieldSelect
          className="wide"
          value={current[key]}
          disabled={!choices.length}
          onChange={(e) => edit(current, { [key]: e.target.value })}
        >
          {shelf.isPending && !choices.length && <option value={current[key]}>Đang tải…</option>}
          {choices.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </FieldSelect>
      </label>
    )
  }
  return (
    <aside className="side" aria-label="Cách xuất">
      <LookFilters looks={shelf.data?.looks ?? []} />
      <div className="side-body">
        <div className="props">
          <div className="framed">
            <span className="still">
              <canvas
                ref={preview}
                width="270"
                height="480"
                style={{
                  filter: lookFilter(look),
                  backgroundImage: 'url(/v1/work/sources/' + encodeURIComponent(source) + '/poster)',
                  backgroundSize: 'cover',
                  backgroundPosition: current.focus_x * 100 + '% center',
                }}
              />
            </span>
          </div>
          <label>
            <span className="label">Tên đoạn</span>
            <input
              className="field wide"
              value={current.title}
              maxLength={500}
              onChange={(e) => edit(current, { title: e.target.value })}
            />
          </label>
          {pick(
            'Lấy hình',
            'framing_mode',
            modes.map(([id, name]) => ({ id, name })),
          )}
          {pick(
            'Phụ đề',
            'caption_style',
            shelf.data?.captions ? [...shelf.data.captions, { id: 'none', name: 'Không có phụ đề' }] : [],
          )}
          {pick('Màu', 'lut', shelf.data?.looks ?? [])}
          <div className="under" style={{ margin: 0 }}>
            <button className="btn quiet" disabled={locked} onClick={open}>
              Mở trong Bàn dựng
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
