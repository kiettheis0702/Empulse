import { lookFilter } from '../../shared/work/LookFilters'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Sound, Insert } from './Media'
import { Maximize, Pause, Play, SkipBack } from 'lucide-react'
import { usePlayback } from '../../shared/Player'
import { clock } from '../../shared/work'
import {
  clamp,
  elapsed,
  locate,
  sourceTime,
  type Assets,
  type Project,
  type Shelf,
  type layout,
} from './model'

type Props = {
  p: Project
  assets: Assets
  shelf: Shelf
  missing: string[]
  pending: string[]
  now: number
  playing: boolean
  seek: (v: number) => void
  play: (v: boolean) => void
  timing: ReturnType<typeof layout>
}
const tenth = (v: number) => clock(v).replace(/^([^,]+)$/, '$1,0')
export function PreviewPoster({ poster, style }: { poster?: string; style?: CSSProperties }) {
  return (
    <div className="stage-frame" style={style}>
      {poster && <img alt="" src={poster} />}
      <span className="preview-pending" role="status">
        Đang tạo bản xem thử
      </span>
    </div>
  )
}
export function Preview(props: Props) {
  const {
    p,
    assets,
    shelf,
    now,
    seek,
    playing,
    play,
    missing,
    timing: { starts, lengths, total },
  } = props
  const [safe, setSafe] = useState(false)
  const frame = useRef<HTMLDivElement>(null),
    video = useRef<HTMLVideoElement>(null)
  const i = locate(starts, now),
    s = p.segments[i],
    offset = now - starts[i]
  const ref = s.source || p.source,
    waiting = props.pending.includes(ref),
    src = waiting ? undefined : (assets[ref]?.url ?? undefined)
  const target = sourceTime(s, offset)
  const rate = clamp((sourceTime(s, offset + 0.001) - target) * 1000, 0.25, 4)
  const latest = useRef(props)
  latest.current = props
  const lost = missing.includes(ref)
  const [error, setError] = useState('')
  useEffect(() => setError(''), [src])
  useEffect(() => {
    const el = video.current
    if (!el || lost) return
    const jump = () => {
      el.currentTime = sourceTime(s, latest.current.now - starts[i])
    }
    jump()
    el.addEventListener('loadedmetadata', jump)
    return () => el.removeEventListener('loadedmetadata', jump)
  }, [src, i, s, lost])
  useEffect(() => {
    const el = video.current
    if (!el || lost) return
    el.playbackRate = rate
    if (!playing && Math.abs(el.currentTime - target) > 0.001) el.currentTime = target
  }, [rate, target, playing, lost])
  useEffect(() => {
    const el = video.current
    if (!el || lost || !playing) return
    usePlayback.getState().player?.pause()
    let request = 0,
      animation = 0,
      active = true
    let last = performance.now()
    function tick(t: number) {
      if (!active) return
      const { timing, seek, play } = latest.current
      const next = timing.starts[i] + Math.max(0, elapsed(s, t))
      if (next >= timing.total || (el!.ended && i === timing.starts.length - 1)) {
        play(false)
        seek(timing.total)
        return
      }
      seek(el!.ended ? timing.starts[i + 1] : Math.min(next, timing.starts[i + 1] ?? timing.total))
    }
    function callback(ms: number, meta: VideoFrameCallbackMetadata) {
      last = ms
      tick(meta.mediaTime)
      if (active) request = el!.requestVideoFrameCallback(callback)
    }
    function fallback(ms: number) {
      if (ms - last > 55 && !el!.seeking) tick(el!.currentTime)
      if (active) animation = requestAnimationFrame(fallback)
    }
    const ended = () => tick(el.currentTime)
    el.addEventListener('ended', ended)
    if (el.requestVideoFrameCallback) request = el.requestVideoFrameCallback(callback)
    animation = requestAnimationFrame(fallback)
    void el.play().catch((e) => {
      if (active) {
        setError(el.error ? 'Không đọc được bản xem thử.' : e.message)
        latest.current.play(false)
      }
    })
    return () => {
      active = false
      el.pause()
      el.removeEventListener('ended', ended)
      el.cancelVideoFrameCallback?.(request)
      cancelAnimationFrame(animation)
    }
  }, [playing, src, s, i, lost])
  const shown = (b: { timeline_start: number; duration: number }) =>
    now >= b.timeline_start && now < b.timeline_start + b.duration
  const inserts = p.brolls.filter(shown)
  const split = inserts.some((b) => b.mode === 'split_top')
  const cue = p.captions.find((c) => now >= c.t0 && now < c.t1)
  const fx = p.vfx_cues.find((f) => now >= f.time && now < f.time + f.duration)
  const zoom =
    s.motion !== 'push_in' && s.motion !== 'pull_out'
      ? s.zoom
      : 1 + 0.065 * (s.motion === 'pull_out' ? 1 - offset / lengths[i] : offset / lengths[i])
  const filter = lookFilter(shelf.looks.find((l) => l.id === p.lut))
  const music = props.pending.includes(p.music_path)
    ? undefined
    : shelf.music.find((m) => 'music:' + m.file === p.music_path)?.url || assets[p.music_path]?.url
  const musicTime = now - (p.music_start || 0)
  const caption = p.caption_style
  const prev = p.segments[i - 1],
    overlap = i ? starts[i - 1] + lengths[i - 1] - starts[i] : 0
  const progress = overlap ? offset / overlap : 1
  const frameStyle: CSSProperties = {
    containerType: 'size',
    aspectRatio: p.width + '/' + p.height,
    height: 'min(100%, ' + (100 * p.height) / p.width + 'cqw)',
  }
  return (
    <section className="bench-stage" aria-label="Xem trước">
      <div className="stage-screen" ref={frame} style={{ containerType: 'inline-size' }}>
        {waiting ? (
          <PreviewPoster poster={assets[ref]?.poster} style={frameStyle} />
        ) : (
          <div className="stage-frame" style={frameStyle}>
            {lost ? (
              <span className="lost">Không còn tệp gốc</span>
            ) : (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  filter:
                    fx?.effect === 'rgb_glitch'
                      ? 'hue-rotate(' + Math.round(Math.cos(now * 50) * fx.intensity * 90) + 'deg)'
                      : filter,
                  transform:
                    fx?.effect === 'impact_shake'
                      ? 'translateX(' + Math.sin(now * 80) * fx.intensity * 2 + '%)'
                      : undefined,
                }}
              >
                <video
                  ref={video}
                  src={src}
                  onError={() => {
                    if (!src) return
                    play(false)
                    setError('Không đọc được bản xem thử.')
                  }}
                  muted={!p.has_audio}
                  playsInline
                  preload="auto"
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    top: split ? '37%' : 0,
                    objectFit: p.reframe === 'blur' ? 'contain' : 'cover',
                    objectPosition: s.focus_x * 100 + '% 50%',
                    transformOrigin:
                      (s.motion !== 'push_in' && s.motion !== 'pull_out' ? s.focus_x * 100 : 50) + '% 50%',
                    transform: 'scale(' + zoom + ')',
                  }}
                />
                {progress < 1 &&
                  prev &&
                  !props.pending.includes(prev.source || p.source) &&
                  assets[prev.source || p.source]?.url && (
                    <Insert
                      src={assets[prev.source || p.source].url!}
                      time={sourceTime(prev, now - starts[i - 1])}
                      playing={playing}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: prev.focus_x * 100 + '% 50%',
                        opacity: prev.transition.includes('left') ? 1 : 1 - progress,
                        transform: prev.transition.includes('left')
                          ? 'translateX(-' + progress * 100 + '%)'
                          : undefined,
                      }}
                    />
                  )}
                {src && fx?.effect === 'freeze_cutout' && (
                  <Insert
                    src={src}
                    time={sourceTime(s, Math.max(0, fx.time - starts[i]))}
                    playing={false}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: s.focus_x * 100 + '% 50%',
                    }}
                  />
                )}
                {inserts.map((b) => {
                  const asset = assets[b.path]
                  if (!asset?.url || props.pending.includes(b.path) || missing.includes(b.path)) return null
                  const pip = b.mode === 'pip_card'
                  const style: CSSProperties = {
                    position: 'absolute',
                    objectFit: 'cover',
                    left: pip ? '11%' : 0,
                    top: pip ? '14%' : 0,
                    width: pip ? '78%' : '100%',
                    height: pip ? 'auto' : b.mode === 'split_top' ? '50%' : '100%',
                    aspectRatio: pip ? '16/9' : undefined,
                    border: pip ? '2px solid white' : undefined,
                  }
                  return asset.image ? (
                    <img alt="" key={b.index} src={asset.url} style={style} />
                  ) : (
                    <Insert
                      key={b.index}
                      src={asset.url}
                      time={now - b.timeline_start + (b.in_point || 0)}
                      playing={playing}
                      style={style}
                    />
                  )
                })}
                {p.vignette && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'radial-gradient(transparent 45%,rgba(0,0,0,.5))',
                    }}
                  />
                )}
              </div>
            )}
            {now < 2.4 && p.hook_behind_text && (
              <strong className="caption" style={{ bottom: '75%' }}>
                {p.hook_behind_text}
              </strong>
            )}
            {p.callouts.filter(shown).map((t) => (
              <div
                key={t.index}
                className="caption"
                style={{
                  inset: '13.5% auto auto 50%',
                  transform: 'translateX(-50%)',
                  width: 'max-content',
                  maxWidth: '80%',
                  textAlign: 'left',
                  fontSize: '3.52cqmin',
                  padding: '2cqmin 3.4cqmin',
                  background: 'rgba(11,17,32,.9)',
                  borderRadius: '2.22cqmin',
                  border: '0.28cqmin solid',
                  borderColor:
                    t.style === 'alert-red'
                      ? 'var(--warning)'
                      : t.style === 'emerald-win'
                        ? 'var(--success)'
                        : 'var(--gold)',
                }}
              >
                {t.title}
                <div style={{ fontSize: '2.4cqmin', color: 'var(--gold-hi)' }}>{t.subtitle}</div>
              </div>
            ))}
            {fx && ['hud_track', 'counter_card'].includes(fx.effect) && (
              <span className="caption" style={{ bottom: '50%', opacity: fx.intensity }}>
                {fx.effect === 'counter_card' ? Math.floor((now - fx.time) * 100) : '◎'}
              </span>
            )}
            {cue && (
              <span
                className="caption"
                style={{
                  textTransform: caption === 'hormozi' ? 'uppercase' : undefined,
                  fontWeight: caption === 'dan-koe' ? 400 : undefined,
                  textShadow: caption === 'neon-glow' ? '0 0 6px currentColor' : undefined,
                  background: caption === 'box-pill' ? 'rgba(0,0,0,.5)' : undefined,
                }}
              >
                {cue.words.map((w, j) => (
                  <span
                    key={j}
                    style={{
                      color: (
                        caption === 'karaoke'
                          ? now >= w.t0
                          : caption === 'tiktok-pop' && now >= w.t0 && now < w.t1
                      )
                        ? 'var(--gold-hi)'
                        : undefined,
                    }}
                  >
                    {j ? ' ' : ''}
                    {w.text}
                  </span>
                ))}
              </span>
            )}
            {safe && (
              <span className="safe">
                <i />
                <i />
                <i />
              </span>
            )}
            {playing && music && musicTime >= 0 && musicTime < (p.music_duration || total) && (
              <Sound at={musicTime} url={music} volume={p.music_volume} playing loop />
            )}
            {playing &&
              p.sfx_cues.map((c, j) => {
                const sound = shelf.sounds.find((x) => x.id === c.sfx_id)
                const t = now - c.time
                return sound && t >= 0 && t < (c.duration || sound.duration) ? (
                  <Sound key={j} at={t} url={sound.url} volume={c.gain} playing />
                ) : null
              })}
          </div>
        )}
      </div>
      {error && <span role="alert">{error}</span>}
      <div className="transport">
        <button
          className="icon-btn"
          title="Về đầu"
          aria-label="Về đầu"
          onClick={() => {
            play(false)
            seek(0)
          }}
        >
          <SkipBack />
        </button>
        <button
          className="icon-btn"
          title={playing ? 'Tạm dừng' : 'Phát'}
          aria-label={playing ? 'Tạm dừng' : 'Phát'}
          disabled={lost || waiting}
          onClick={() => {
            if (now >= total) seek(0)
            play(!playing)
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <span className="clock" style={{ margin: '0 auto' }}>
          {tenth(now)} / {tenth(total)}
        </span>
        <button
          className="btn quiet"
          style={{ minHeight: 32 }}
          aria-pressed={safe}
          onClick={() => setSafe(!safe)}
        >
          Vùng an toàn
        </button>
        <button
          className="icon-btn"
          title="Toàn màn hình"
          aria-label="Toàn màn hình"
          onClick={() => void frame.current?.requestFullscreen()}
        >
          <Maximize />
        </button>
      </div>
    </section>
  )
}
