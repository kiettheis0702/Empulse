import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Image, MessageSquare, Play, X, Check, Circle, LoaderCircle } from 'lucide-react'
import { clock } from '../../shared/work'
import { usePlayback } from '../../shared/Player'
import type { Revision } from './model'
type Frame = { url: string; width?: number }
type Call = {
  model: string
  provider: string
  stage: string
  scene_id: string
  opening?: number
  detail: string
}
export type Plan = {
  digest: string
  ticket?: string
  undrawn: boolean
  external: boolean
  edge?: boolean
  remote_visual?: boolean
  scenes: string[]
  calls: Call[]
  hook_calls?: Call[]
  openings: string[]
  qa: {
    ok: boolean
    issues?: string[]
    overlap?: boolean
    unreadable?: boolean
    count?: number
    issue?: string
    scene?: number
    frames?: Frame[]
    missing?: boolean
    missing_scenes?: number[]
    output: string
  }
}
export type Render = {
  job_id: string
  started_at?: number
  finished_at?: number
  scenes?: string[]
  artifact?: { id: string; title: string; url: string; library_id?: string }
  log?: string
  state: string
  reason: string
  preview: boolean
  step: number
  scene_step?: number
  scene_total?: number
}
export function Frames({
  scene,
  frames,
  close,
  overlap,
}: {
  scene?: number
  frames: Frame[]
  close: () => void
  overlap?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return createPortal(
    <dialog className="chooser" ref={ref} onCancel={close} aria-labelledby="chooser-title">
      <header>
        <h2 id="chooser-title">
          {overlap ? 'Chữ đè hình' : 'Ảnh lỗi'} ở cảnh {scene}
        </h2>
        <button className="icon-btn" title="Đóng" aria-label="Đóng" onClick={close}>
          <X />
        </button>
      </header>
      <div className="chooser-body">
        <div className="frames">
          {frames.map((f) => (
            <figure key={f.url}>
              <span className="still">
                <img src={f.url} alt="" />
              </span>
              {f.width && <figcaption className="meta">Màn rộng {f.width} px</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
export function Progress({ job, stop }: { job: Render; stop: () => void }) {
  const index = job.step < 3 ? 0 : job.step < 6 ? 1 : 2
  const title = job.preview ? 'Đang dựng bản thử' : 'Đang dựng bản cuối'
  return (
    <div className="task" role="status">
      <span>
        <strong>{title}</strong>
        <br />
        <span className="meta">
          {job.reason || (
            <>
              {job.started_at &&
                'Bắt đầu lúc ' +
                  new Date(job.started_at * 1000).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }) +
                  '. '}
              Bạn có thể rời trang, việc vẫn chạy.
            </>
          )}
        </span>
      </span>
      <button className="btn quiet" onClick={stop}>
        Dừng
      </button>
      <progress max={6} value={job.step || undefined} aria-label={title} />
      <ol className="stages">
        {['Giọng đọc', 'Hình từng cảnh', 'Ghép âm thanh và phụ đề'].map((x, i) => (
          <li key={x} aria-current={i === index ? 'step' : undefined}>
            {i < index ? <Check className="state-ok" /> : i === index ? <LoaderCircle /> : <Circle />}
            {x}
            {i === 1 && index === 1 && job.scene_step && job.scene_total
              ? ', ' + job.scene_step + ' trên ' + job.scene_total
              : ''}
          </li>
        ))}
      </ol>
    </div>
  )
}
const services: Record<string, string> = {
  tts: 'giọng đọc AI',
  whisper: 'chép lời tự động',
  image: 'hình ảnh AI',
  video: 'video AI',
  stock: 'tư liệu',
  website: 'ảnh chụp trang web',
}
const providers: Record<string, string> = {
  openai: 'OpenAI',
  fpt: 'FPT',
  fal: 'fal.ai',
  higgsfield: 'Higgsfield',
  gemini: 'Gemini',
}

function numbers(values: Set<number>, unit: string) {
  const list = [...values].sort((a, b) => a - b)
  if (list.length < 2) return String(list[0])
  const last = list.pop()
  return list.join(', ') + ' và ' + (list.length === 1 && unit ? unit + ' ' : '') + last
}
export function costs(plan: Plan) {
  const { calls, scenes } = plan
  if (!calls.length && plan.edge)
    return plan.remote_visual
      ? 'Không tốn phí. Giọng đọc Edge và hình cần có mạng.'
      : 'Không tốn phí. Giọng đọc Edge cần có mạng, hình dựng trên máy.'
  if (!calls.length) return plan.external ? 'Không tốn phí.' : 'Không tốn phí. Giọng đọc và hình đều chạy trên máy.'
  const groups = new Map<string, { unit: string; indices: Set<number>; description: string }>()
  const affected = new Set<number>()
  for (const call of calls) {
    const index = call.opening ?? scenes.indexOf(call.scene_id?.split('[')[0]) + 1
    const unit = call.opening ? 'câu mở đầu' : index ? 'cảnh' : 'cả video'
    if (unit === 'cảnh') affected.add(index)
    const provider = providers[call.provider?.toLowerCase()] ?? 'dịch vụ bên ngoài'
    const description = (services[call.stage] ?? 'dịch vụ AI') + ' (' + provider + ')'
    const key = unit + description
    if (!groups.has(key)) groups.set(key, { unit, description, indices: new Set() })
    groups.get(key)!.indices.add(index)
  }
  const parts = [...groups.values()]
    .map(({ unit, indices, description }) => {
      const label = unit === 'cả video' ? unit : unit + ' ' + numbers(indices, unit === 'cảnh' ? unit : '').trim()
      return label + ' dùng ' + description
    })
    .join('; ')
  const text =
    affected.size && [...groups.values()].every((g) => g.unit === 'cảnh')
      ? affected.size + ' cảnh cần gọi dịch vụ tính phí: ' + parts
      : parts.charAt(0).toUpperCase() + parts.slice(1)
  return text + '. Studio không biết trước giá.'
}

export function Approved({ rev, count, session }: { rev: Revision; count: number; session: { aspect: string } }) {
  const player = useRef<HTMLVideoElement>(null)
  const [play, start] = useState(false)
  return (
    <aside aria-label="Bản đã chốt">
      <h2 style={{ marginBottom: 10 }}>Bản nháp đã chốt</h2>
      <div
        className="stage-frame"
        style={{
          height: 'auto',
          width: '100%',
          aspectRatio: session.aspect.replace(':', '/'),
        }}
      >
        <video
          style={{ height: '100%', width: '100%' }}
          src={rev.url}
          poster={rev.poster}
          ref={player}
          controls={play}
          onPause={() => start(false)}
        />
        {!play && (
          <button
            className="big-play"
            title="Phát"
            aria-label="Phát"
            onClick={() => {
              usePlayback.getState().player?.pause()
              void player.current?.play().then(() => start(true))
            }}
            style={{
              position: 'absolute',
              inset: 0,
              margin: 'auto',
              width: 52,
              height: 52,
              borderRadius: '50%',
              color: '#f2f0ec',
              background: 'rgba(12,11,10,.72)',
            }}
          >
            <Play />
          </button>
        )}
      </div>
      <p className="meta" style={{ marginTop: 8 }}>
        Bản {rev.number} · {clock(rev.seconds)} · {count} ghi chú chưa xong
      </p>
    </aside>
  )
}

export function Quality({
  aspect,
  preview,
  select,
}: {
  aspect: string
  preview: boolean
  select: (preview: boolean) => void
}) {
  const sizes =
    aspect === '9:16'
      ? ['1080 × 1920', '540 × 960']
      : aspect === '16:9'
        ? ['1920 × 1080', '960 × 540']
        : ['1080 × 1080', '540 × 540']
  return (
    <div className="choices">
      {[true, false].map((p) => (
        <label className="choice" key={String(p)}>
          <input
            className="radio"
            type="radio"
            name="kind"
            checked={preview === p}
            onChange={() => {
              select(p)
            }}
          />
          <span>
            <strong>{p ? 'Bản thử' : 'Bản cuối'}</strong>
            <small className="meta" style={{ display: 'block' }}>
              {sizes[Number(p)]}
              {p ? ', xong nhanh để xem trước' : ', để đăng'}
            </small>
          </span>
        </label>
      ))}
    </div>
  )
}
export function qaSummary(qa: Plan['qa']) {
  if (qa.ok) return 'Không có chữ đè hình.' + (qa.count ? ' Đã kiểm ' + qa.count + ' khung ở 3 cỡ màn hình.' : '')
  if (qa.unreadable) return 'Không kiểm được hình.'
  if (qa.missing) return 'Kiểm được sau khi dựng bản thử lần đầu.'
  const count = (qa.issues?.length ?? 1) - 1
  const parts: string[] = []
  if (qa.issue) parts.push('Cảnh ' + qa.scene + ': ' + qa.issue)
  if (count > 0) parts.push('Còn ' + count + ' chỗ khác.')
  if (qa.missing_scenes?.length)
    parts.push('Cảnh ' + numbers(new Set(qa.missing_scenes), '') + ' chưa dựng nên chưa kiểm được.')
  return parts.join(' ') || 'Không kiểm được hình.'
}

export function QaActions({ qa, show, ask }: { qa: Plan['qa']; show: () => void; ask: (text: string) => void }) {
  const errors = qa.issues?.join('\n') || qa.output || qaSummary(qa)
  const actions = (
    <>
      {!!qa.frames?.length && (
        <button className="btn quiet" onClick={show}>
          <Image />
          Xem ảnh lỗi
        </button>
      )}
      <button className="btn quiet" onClick={() => ask('Sửa tất cả các lỗi sau trong video.\n' + errors)}>
        <MessageSquare />
        Nhờ AI sửa
      </button>
    </>
  )
  if (!qa.unreadable) return <div className="more under">{actions}</div>
  return (
    <div className="more">
      <details>
        <summary>Chi tiết lỗi</summary>
        <pre className="meta" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {qa.output}
        </pre>
      </details>
      <div className="under">{actions}</div>
    </div>
  )
}
