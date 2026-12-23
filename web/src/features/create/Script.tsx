import { useRef, useState } from 'react'
import { CircleCheck, CircleDashed, Flag, Plus, Trash2, TriangleAlert } from 'lucide-react'
import { Picture, Listen } from './Picture'
import { Segments, Still, secs } from '../../shared/work'
import { Duration, VoiceField } from './Fields'
import { estimate, move, type Form, type Scene } from './model'

type Props = {
  doc: Form
  change: (d: Form) => void
  selected?: string | null
  select: (id: string) => void
  blur: () => void
  shot: (s: Scene) => void
  locked: boolean
}
const reviews = {
  approved: [CircleCheck, 'state-ok', 'Đã chốt'],
  needs_work: [TriangleAlert, 'state-fix', 'Cần sửa'],
  pending: [CircleDashed, 'state-wait', 'Chờ duyệt'],
} as const

export default function Script({ doc, change, selected, select, blur, shot, locked }: Props) {
  const { scenes, brief } = doc
  const [deleted, undo] = useState<{ scene: Scene; index: number }>()
  const [confirm, ask] = useState('')
  const ref = useRef(doc)
  ref.current = doc
  const s = selected === '-1' ? null : (scenes.find((x) => x.id === selected) ?? scenes[0])
  const goal = (fields: Partial<Form['brief']>) => change({ ...doc, brief: { ...brief, ...fields } })
  function edit(fields: Partial<Scene>) {
    const current = ref.current
    change({
      ...current,
      scenes: current.scenes.map((x) => (x.id === s?.id ? { ...x, review: 'pending', ...fields } : x)),
    })
  }
  function reorder(i: number, to: number) {
    const list = move(scenes, i, to)
    if (list !== scenes) change({ ...doc, scenes: list })
  }
  function add() {
    const scene: Scene = {
      id: 's-' + crypto.randomUUID(),
      title: '',
      text: '',
      note: '',
      seconds: 3,
      review: 'pending',
      mode: 've',
      emphasis: '',
    }
    change({ ...doc, scenes: [...scenes, scene] })
    select(scene.id)
  }
  function remove(scene: Scene) {
    const index = scenes.indexOf(scene)
    const left = scenes.filter((x) => x !== scene)
    undo({ scene, index })
    ask('')
    change({ ...doc, scenes: left })
    select(left[Math.min(index, left.length - 1)].id)
  }
  return (
    <div className="script" onBlur={blur}>
      <section className="scenes" aria-label="Các cảnh">
        <div className="scene-list">
          <button className="scene-row brief" onClick={() => select('-1')} aria-current={!s ? 'true' : undefined}>
            <Flag />
            <span>
              <strong>Mục tiêu video</strong>
            </span>
          </button>
          {scenes.map((x, i) => {
            const [Icon, cls, label] = reviews[x.review]
            return (
              <button
                key={x.id}
                className="scene-row"
                draggable
                aria-current={s === x ? 'true' : undefined}
                onClick={() => select(x.id)}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', x.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  reorder(
                    scenes.findIndex((v) => v.id === e.dataTransfer.getData('text/plain')),
                    i,
                  )
                }}
                onKeyDown={(e) => {
                  if (e.altKey && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
                    e.preventDefault()
                    reorder(i, i + (e.key === 'ArrowUp' ? -1 : 1))
                  }
                }}
              >
                <Still src={x.src} />
                <span className="min-w-0">
                  <strong>
                    {i + 1}. {x.title.replace(/\r?\n/g, ' ')}
                  </strong>
                  <small>{secs(x.seconds)}</small>
                </span>
                <Icon className={cls} role="img" aria-label={label} />
              </button>
            )
          })}
        </div>
        <div className="scenes-foot">
          <span className="meta">
            {scenes.length} cảnh · {secs(scenes.reduce((a, x) => a + x.seconds, 0))}
            {!!brief.target_duration_sec && (
              <>
                <br />
                Mong muốn {secs(brief.target_duration_sec)}
              </>
            )}
          </span>
          <button className="btn quiet" onClick={add}>
            <Plus />
            Thêm cảnh
          </button>
        </div>
      </section>
      <section className="scene-edit" aria-label={s ? 'Nội dung cảnh' : 'Mục tiêu video'}>
        {deleted && (
          <div className="work-note" role="status">
            Đã xóa cảnh
            <button
              className="btn quiet"
              onClick={() => {
                const list = [...scenes]
                list.splice(deleted.index, 0, deleted.scene)
                change({ ...doc, scenes: list })
                select(deleted.scene.id)
                undo(undefined)
              }}
            >
              Hoàn tác
            </button>
          </div>
        )}
        {!s ? (
          <div className="scene-form" style={{ gridTemplateColumns: 'minmax(0,680px)' }}>
            <div>
              <label>
                <span className="label">Tên video</span>
                <input
                  className="field title-field"
                  value={doc.title}
                  onChange={(e) => change({ ...doc, title: e.target.value })}
                />
              </label>
              <label>
                <span className="label">Điều người xem cần nhớ</span>
                <textarea
                  className="field area"
                  rows={3}
                  value={brief.message}
                  onChange={(e) => goal({ message: e.target.value })}
                />
              </label>
              <label>
                <span className="label">Người xem</span>
                <input
                  className="field wide"
                  value={brief.audience}
                  onChange={(e) => goal({ audience: e.target.value })}
                />
              </label>
              <div className="pair">
                <Duration
                  goal
                  value={brief.target_duration_sec}
                  onChange={(target_duration_sec) => goal({ target_duration_sec })}
                />
                <VoiceField voice={doc.voice} onChange={(voice) => change({ ...doc, voice })} />
              </div>
              <label>
                <span className="label">Phong cách hình</span>
                <textarea
                  className="field area"
                  rows={2}
                  value={brief.style_notes}
                  onChange={(e) => goal({ style_notes: e.target.value })}
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="scene-form" key={s.id}>
            <div className="scene-pic">
              {s.src ? (
                <Still src={s.src} />
              ) : (
                <span className="still">
                  <p>Chưa có hình. Bản nháp sẽ vẽ phác theo mô tả.</p>
                </span>
              )}
            </div>
            <div>
              <label>
                <span className="label">Tên cảnh</span>
                <textarea
                  rows={1}
                  className="field title-field"
                  value={s.title}
                  onChange={(e) => edit({ title: e.target.value })}
                />
              </label>
              <div>
                <label>
                  <span className="label">Lời đọc</span>
                  <textarea
                    className="field area"
                    rows={5}
                    value={s.text}
                    onChange={(e) =>
                      edit({
                        text: e.target.value,
                        seconds: locked ? s.seconds : estimate(e.target.value).seconds,
                      })
                    }
                  />
                </label>
                <div className="under">
                  <span className="meta">
                    {estimate(s.text).count} từ · khoảng {secs(s.seconds)}
                  </span>
                  <Listen text={s.text} voice={doc.voice} />
                </div>
              </div>
              <label>
                <span className="label">Hình trên màn</span>
                <textarea
                  className="field area"
                  rows={3}
                  value={s.note}
                  onChange={(e) => edit({ note: e.target.value })}
                />
              </label>
              <div>
                <span className="label">Lấy hình từ</span>
                <Picture s={s} edit={edit} shot={() => shot(s)} />
              </div>
              <label>
                <span className="label">Chữ cần nhấn</span>
                <textarea
                  rows={1}
                  className="field emphasis-field"
                  value={s.emphasis}
                  onChange={(e) => edit({ emphasis: e.target.value })}
                />
              </label>
              <div>
                <span className="label">Duyệt cảnh này</span>
                <Segments
                  className="fill"
                  label="Duyệt cảnh này"
                  items={[
                    ['pending', 'Chờ duyệt'],
                    ['needs_work', 'Cần sửa'],
                    ['approved', 'Đã chốt'],
                  ]}
                  value={s.review}
                  onChange={(review) => edit({ review })}
                />
              </div>
              <div className="start-actions">
                {confirm === s.id && (
                  <button className="btn quiet" onClick={() => ask('')}>
                    Hủy
                  </button>
                )}
                <button
                  className="btn quiet"
                  disabled={scenes.length === 1}
                  onClick={() => (confirm === s.id ? remove(s) : ask(s.id))}
                >
                  <Trash2 />
                  {confirm === s.id ? 'Xác nhận xóa cảnh' : 'Xóa cảnh'}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
