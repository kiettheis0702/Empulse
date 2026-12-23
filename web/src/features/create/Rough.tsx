import { useRef, useState } from 'react'
import { CircleAlert, Film } from 'lucide-react'
import { active, clock, TaskCard, Transport, type Job } from '../../shared/work'
import { FieldSelect } from '../../shared/FieldSelect'
import { usePlayback } from '../../shared/Player'
import type { Revision, Session } from './model'

type Props = {
  session: Session
  rev?: Revision
  choose: (id: string) => void
  render: () => void
  job?: Job
  action: (op: string, fields?: Record<string, unknown>) => Promise<boolean | undefined>
}
export default function Rough(p: Props) {
  const { rev, job, render } = p
  const task = job && job.state !== 'done' && job.state !== 'cancelled'
  return (
    <>
      {task ? (
        <div className="running">
          <TaskCard
            job={
              active(job) && rev
                ? {
                    ...job,
                    stage: job.stage + ' Bạn vẫn xem được bản ' + rev.number + ' bên dưới.',
                  }
                : job
            }
          />
        </div>
      ) : rev?.stale ? (
        <div className="work-note" role="status">
          <CircleAlert />
          Kịch bản đã đổi sau bản nháp này.
          <button className="btn quiet" onClick={render}>
            Dựng nháp lại
          </button>
        </div>
      ) : null}
      {rev ? (
        <Review key={rev.id} {...p} rev={rev} />
      ) : (
        !task && (
          <div className="library-empty">
            <Film />
            <h2>Chưa có bản nháp</h2>
            <p className="meta">
              Bản nháp ghép hình phác, lời đọc và nhịp cảnh để bạn xem trước. Chạy trên máy, không tốn phí.
            </p>
            <button className="btn-primary" onClick={render}>
              Dựng bản nháp
            </button>
          </div>
        )
      )}
    </>
  )
}

function Review({ session, rev, choose, action }: Props & { rev: Revision }) {
  const player = useRef<HTMLVideoElement>(null)
  const [now, time] = useState(0)
  const [playing, play] = useState(false)
  const [muted, mute] = useState(false)
  const key = 'create.note.' + session.slug + rev.id
  const [text, write] = useState(sessionStorage.getItem(key) || '')
  const notes = session.notes.filter((n) => n.revision_id === rev.id)
  const index = rev.scenes.reduce((i, x, j) => (now >= x.start ? j : i), 0)
  function seek(t: number) {
    player.current!.currentTime = t
    time(t)
  }
  function toggle() {
    const v = player.current!
    if (v.paused) void v.play()
    else v.pause()
  }
  function add() {
    void action('note', { at: now, scene: rev.scenes[index].id, text }).then((saved) => {
      if (!saved || sessionStorage.getItem(key) !== text) return
      write('')
      sessionStorage.removeItem(key)
    })
  }
  return (
    <div className="review">
      <section className="review-stage" aria-label="Bản nháp">
        <div className="stage-screen">
          <div className="stage-frame" style={{ aspectRatio: session.aspect.replace(':', '/') }}>
            <video
              ref={player}
              style={{ height: '100%', width: '100%' }}
              src={rev.url}
              poster={rev.poster}
              muted={muted}
              playsInline
              onClick={toggle}
              onTimeUpdate={(e) => time(e.currentTarget.currentTime)}
              onPlay={() => {
                usePlayback.getState().player?.pause()
                play(true)
                if (!rev.viewed) void action('view')
              }}
              onPause={() => play(false)}
            />
          </div>
        </div>
        <Transport
          now={now}
          duration={rev.seconds}
          playing={playing}
          muted={muted}
          onPlay={toggle}
          onSeek={seek}
          onMute={() => mute(!muted)}
          onFullscreen={() => player.current?.requestFullscreen()}
        />
        <div className="scene-strip">
          {rev.scenes.map((x, i) => (
            <button
              key={x.id}
              style={{ flexGrow: x.seconds * 10 }}
              title={x.title}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => seek(x.start)}
            >
              <span>
                {i + 1}. {x.title}
              </span>
            </button>
          ))}
          {notes.map((n) => (
            <i key={n.id} className="pin" style={{ left: (n.global_time_sec / rev.seconds) * 100 + '%' }} />
          ))}
        </div>
      </section>
      <aside className="side" aria-label="Ghi chú">
        <div className="side-body">
          <div className="under" style={{ margin: '0 0 12px' }}>
            <h2 style={{ marginRight: 'auto' }}>Ghi chú</h2>
            <FieldSelect aria-label="Chọn" value={rev.id} onChange={(e) => choose(e.target.value)}>
              {session.revisions.map((r, i) => (
                <option key={r.id} value={r.id}>
                  Bản nháp {r.number}
                  {!i ? ', mới nhất' : ''}
                </option>
              ))}
            </FieldSelect>
          </div>
          {notes.map((n) => (
            <article className="note" key={n.id} data-done={n.status === 'resolved'}>
              <input
                className="form-check"
                type="checkbox"
                checked={n.status === 'resolved'}
                aria-label="Đã xong"
                onChange={(e) => action('resolve', { note: n.id, done: e.target.checked })}
              />
              <div>
                <button title={'Tới ' + clock(n.global_time_sec)} onClick={() => seek(n.global_time_sec)}>
                  {clock(n.global_time_sec)} · Cảnh {rev.scenes.findIndex((x) => x.id === n.scene_id) + 1}
                </button>
                <p>{n.text}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="side-foot">
          <label>
            <span className="label">
              Ghi chú tại {clock(now)}, cảnh {index + 1}
            </span>
            <textarea
              className="field area"
              rows={2}
              placeholder="Cần đổi gì ở đây?"
              value={text}
              onChange={(e) => {
                write(e.target.value)
                sessionStorage.setItem(key, e.target.value)
              }}
            />
          </label>
          <div className="under">
            <span className="meta"></span>
            <button className="btn quiet" onClick={add}>
              Thêm ghi chú
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
