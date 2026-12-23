import { useState, useEffect, useRef } from 'react'
import { Columns2, Play, Pause } from 'lucide-react'
import { go, useRoute } from '../../shell/route'
import { api } from '../../shared/api'
import { FieldSelect } from '../../shared/FieldSelect'
import { usePlayback } from '../../shared/Player'
import { Segments, TaskCard, WorkBar, useJobs, active, type Job } from '../../shared/work'
import { clock, probe, useLibrary, type Video, type Version } from './api'
import { versionName } from './Playback'
import './Compare.css'

type Props = { video?: Video; update: (patch: Record<string, string>) => void }

export default function Compare({ video, update }: Props) {
  const { params } = useRoute()
  const versions = video?.versions ?? []
  const left = params.has('trai') ? versions.find((v) => v.id === params.get('trai')) : versions[0]
  const right = params.has('phai') ? versions.find((v) => v.id === params.get('phai')) : versions[1]
  const [audio, listen] = useState('left')
  const [now, setTime] = useState(0)
  const [playing, play] = useState(false)
  const [issue, error] = useState('')
  const [broken, setBroken] = useState<Record<string, string>>({})
  const position = useRef(0)
  const screens = useRef<(HTMLVideoElement | null)[]>([])
  const { retry: refreshLibrary } = useLibrary()
  const jobs = useJobs(video ? 'compare:' + video.key : '')
  const job = jobs.data?.[0]
  const saving = useRef('')
  const [savedVersion, setSavedVersion] = useState('')
  function track(next: Job) {
    saving.current = next.id
    setSavedVersion('')
  }
  const duration = Math.max(left?.duration || 0, right?.duration || 0)
  const blocked = !left || !right || !!broken[left.id] || !!broken[right.id]
  function seek(seconds: number) {
    setTime((position.current = seconds))
    for (const el of screens.current) if (el?.readyState) el.currentTime = Math.min(seconds, el.duration)
  }

  useEffect(
    () =>
      usePlayback.subscribe((s) => {
        if (s.playing) play(false)
      }),
    [],
  )
  useEffect(() => {
    if (!job) return
    if (active(job) && jobs.isFetchedAfterMount) track(job)
    if (job.state === 'done' && job.id === saving.current) {
      saving.current = ''
      setSavedVersion(String(job.result?.version ?? ''))
      void refreshLibrary()
    }
  }, [job, jobs.isFetchedAfterMount])
  useEffect(() => {
    const pair = screens.current.filter((v): v is HTMLVideoElement => !!v)
    if (pair.length !== 2 || blocked) return
    // The longer stream owns the clock. Rejoin the replacement at the current position.
    let [master, other] = pair
    let frame = 0,
      disposed = false
    function sync() {
      const time = master.currentTime
      setTime((position.current = time))
      if (master.ended) {
        play(false)
        return
      }
      // play() on an ended stream rewinds it, even a few milliseconds before the master catches up.
      if (time >= other.duration || (other.ended && time >= other.duration - 0.08)) {
        if (!other.paused) other.pause()
        if (!other.ended && !other.seeking && other.currentTime < other.duration)
          other.currentTime = other.duration
      } else if (!other.seeking) {
        const drift = time - other.currentTime
        if (Math.abs(drift) > 0.055) other.currentTime = time
        else other.playbackRate = 1 + drift * 0.8
        if (other.paused) start(other)
      }
      frame = requestAnimationFrame(sync)
    }
    function start(el: HTMLVideoElement) {
      void el.play().catch((e) => {
        if (!disposed && e.name !== 'AbortError') {
          play(false)
          error('Không phát được bản này ở đây.')
        }
      })
    }
    function ready() {
      if (pair.some((el) => el.readyState < 1)) return
      for (const el of pair) el.removeEventListener('loadedmetadata', ready)
      ;[master, other] = pair.sort((a, b) => b.duration - a.duration)
      seek(Math.min(position.current, master.duration))
      if (!playing) return
      usePlayback.getState().player?.pause()
      for (const el of pair) if (position.current < el.duration) start(el)
      frame = requestAnimationFrame(sync)
    }
    for (const el of pair) el.addEventListener('loadedmetadata', ready)
    ready()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      for (const el of pair) {
        el.removeEventListener('loadedmetadata', ready)
        el.pause()
        el.playbackRate = 1
      }
    }
  }, [left?.id, right?.id, playing, blocked])

  async function diagnose(x: Version) {
    play(false)
    const message =
      (await probe(x.url)) === 404 ? 'Không còn tệp này trên máy.' : 'Không phát được bản này ở đây.'
    setBroken((old) => ({ ...old, [x.id]: message }))
  }
  async function save() {
    if (!video || blocked || !left || !right) return
    error('')
    try {
      const next = await api<Job>('edit/shorts/compare', {
        key: video.key,
        left: left.id,
        right: right.id,
        audio,
      })
      track(next)
      await jobs.refetch()
    } catch (e) {
      error((e as Error).message)
    }
  }
  function side(x: Version | undefined, i: number) {
    return (
      <div>
        <FieldSelect
          className="wide"
          aria-label={i ? 'Bản phải' : 'Bản trái'}
          value={x?.id ?? ''}
          onChange={(e) => {
            error('')
            const id = e.target.value
            setBroken((old) => {
              const next = { ...old }
              delete next[id]
              return next
            })
            update({
              trai: i ? (left?.id ?? params.get('trai') ?? '') : e.target.value,
              phai: i ? e.target.value : (right?.id ?? params.get('phai') ?? ''),
            })
          }}
        >
          {!x && (
            <option disabled value="">
              Không còn tệp
            </option>
          )}
          {versions.map((v) => (
            <option key={v.id} value={v.id}>
              {versionName(video!, v)}
            </option>
          ))}
        </FieldSelect>
        <div className="stage-frame">
          {x && (
            <video
              key={x.id}
              playsInline
              preload="metadata"
              ref={(el) => {
                screens.current[i] = el
              }}
              src={x.url}
              muted={i === 0 ? audio === 'right' : audio === 'left'}
              poster={x.poster ?? undefined}
              onError={() => void diagnose(x)}
            />
          )}
          {(!x || broken[x.id]) && (
            <span role="alert" className="lost">
              {x ? broken[x.id] : 'Không còn tệp này trên máy.'}
            </span>
          )}
        </div>
      </div>
    )
  }
  const toggle = playing ? 'Tạm dừng' : 'Phát cả hai'
  return (
    <main className="work" aria-label="So sánh hai bản">
      <WorkBar
        back="Về Kho video"
        title={video?.title ?? 'So sánh hai bản'}
        onBack={() => update({ so: '', trai: '', phai: '' })}
      >
        <span className="saved" />
        <button
          className="btn quiet"
          title="Lưu thành video"
          aria-label="Lưu thành video"
          disabled={blocked || (!!job && active(job))}
          onClick={save}
        >
          <Columns2 aria-hidden />
          <span className="btn-text">Lưu thành video</span>
        </button>
      </WorkBar>
      {issue && (
        <p className="work-note" role="alert">
          {issue}
        </p>
      )}
      {job && job.state !== 'done' && job.state !== 'cancelled' && (
        <div className="running">
          <TaskCard job={job} onChange={track} />
        </div>
      )}
      {video && savedVersion && (
        <div className="work-note" role="status">
          Đã lưu video so sánh.
          <button className="btn quiet" onClick={() => go('video', { key: video.key, ban: savedVersion })}>
            Xem trong Kho video
          </button>
        </div>
      )}
      {video && (
        <div className="duel">
          <div className="duel-pair">
            {side(left, 0)}
            {side(right, 1)}
          </div>
          <div className="transport">
            <button
              className="icon-btn"
              title={toggle}
              aria-label={toggle}
              disabled={blocked}
              onClick={() => {
                if (now >= duration - 0.01) seek(0)
                play(!playing)
              }}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <input
              type="range"
              value={now}
              min="0"
              max={duration}
              step="0.01"
              aria-label="Vị trí phát"
              onChange={(e) => seek(e.target.valueAsNumber)}
            />
            <span className="clock">
              {clock(now)} / {clock(duration)}
            </span>
            <span className="meta">Nghe</span>
            <Segments
              className="fill"
              items={[
                ['left', 'Trái'],
                ['right', 'Phải'],
              ]}
              label="Nghe bản nào"
              value={audio}
              onChange={listen}
            />
          </div>
        </div>
      )}
    </main>
  )
}
