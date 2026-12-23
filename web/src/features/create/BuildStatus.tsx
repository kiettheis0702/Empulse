import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Play, X, Check, Circle, LoaderCircle } from 'lucide-react'
import { clock } from '../../shared/work'
import { usePlayback } from '../../shared/Player'
import type { Revision } from './model'
type Frame = { url: string; width?: number }
type Call = {
  model: string
  provider: string
  stage: string
  scene_id: string
  detail: string
}
export type Plan = {
  digest: string
  ticket?: string
  undrawn: boolean
  external: boolean
  scenes: string[]
  calls: Call[]
  hook_calls?: Call[]
  openings: string[]
  qa: {
    ok: boolean
    count?: number
    issue?: string
    scene?: number
    frames?: Frame[]
    missing?: boolean
    output: string
  }
}
export type Render = {
  job_id: string
  started_at?: number
  state: string
  reason: string
  preview: boolean
  step: number
  scene_step?: number
  scene_total?: number
}
export function Frames({ scene, frames, close }: { scene?: number; frames: Frame[]; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return createPortal(
    <dialog className="chooser" ref={ref} onCancel={close} aria-labelledby="chooser-title">
      <header>
        <h2 id="chooser-title">Chữ đè hình ở cảnh {scene}</h2>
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
export function costs(plan: Plan) {
  const { calls, scenes } = plan
  if (!calls.length) return plan.external ? 'Không tốn phí.' : 'Không tốn phí. Giọng đọc và hình đều chạy trên máy.'
  const indices = calls.map((c) => scenes.indexOf(c.scene_id) + 1)
  if (
    calls.length === 2 &&
    indices.every(Boolean) &&
    calls.every(
      (c) => c.stage === 'video' && c.provider.toLowerCase() === 'higgsfield' && c.model === calls[0].model,
    )
  )
    return (
      '2 cảnh cần gọi dịch vụ tính phí: cảnh ' +
      indices[0] +
      ' và cảnh ' +
      indices[1] +
      ' dùng video AI (Higgsfield). Studio không biết trước giá.'
    )
  return (
    calls
      .map((c, i) =>
        [indices[i] ? 'Cảnh ' + indices[i] : c.scene_id, c.stage, c.provider, c.model, c.detail].join(' · '),
      )
      .join('. ') + '. Studio không biết trước giá.'
  )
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
