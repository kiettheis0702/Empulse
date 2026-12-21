import { useEffect, useRef, useState } from 'react'
import { AudioLines, Pause, Play, Repeat, Volume2, VolumeX, X } from 'lucide-react'
import WaveSurfer from 'wavesurfer.js'
import { create } from 'zustand'
import { asset, time } from './api'

export type Track = {
  id: string
  title: string
  source: 'Mẫu gốc' | 'Bản tạo' | 'So A/B'
  gainDb?: number
  startAt?: number
  /** Effects page: play a variant rendered for this history item. */
  effectsHistory?: string
  /** Projects page: play an asset served by the project router. */
  projectSlug?: string
}
/** Where a track's audio comes from: effects variant, project asset, or the library asset route. */
export function trackUrl(track: Track): string {
  if (track.effectsHistory)
    return '/v1/effects/' + encodeURIComponent(track.effectsHistory) + '/listen/' + encodeURIComponent(track.id)
  if (track.projectSlug)
    return '/v1/projects/' + encodeURIComponent(track.projectSlug) + '/assets/' + encodeURIComponent(track.id)
  return asset(track.id)
}
interface Playback {
  track: Track | null
  playing: boolean
  player: (Pick<WaveSurfer, 'pause' | 'playPause'> & { getCurrentTime?: () => number }) | null
  select: (track: Track | null) => void
}
export const usePlayback = create<Playback>((set, get) => ({
  track: null,
  playing: false,
  player: null,
  select: (track) => {
    const current = get()
    if (
      track &&
      track.id === current.track?.id &&
      track.title === current.track.title &&
      track.source === current.track.source &&
      current.player
    ) {
      void current.player.playPause().catch(() => set({ playing: false }))
      return
    }
    current.player?.pause()
    // A retry from the footer can pass the same object. Restart the load effect.
    set({ track: track && { ...track }, player: null, playing: false })
  },
}))

export function Listen({
  track, label, className = '', equalizer = false,
}: {
  track: Track | null
  label: string
  className?: string
  equalizer?: boolean
}) {
  const playing = usePlayback(
    (s) =>
      !!track &&
      track.id === s.track?.id &&
      track.source === s.track.source &&
      track.title === s.track.title &&
      s.playing,
  )
  const action = track ? (playing ? 'Tạm dừng ' : 'Phát ') + label : 'Không có tệp âm thanh'
  return (
    <button
      className={'listen ' + className}
      data-active={playing}
      disabled={!track}
      aria-label={action}
      title={action}
      onClick={() => usePlayback.getState().select(track)}
    >
      {equalizer ? <AudioLines /> : playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
    </button>
  )
}

export function AudioPlayer({ track, light }: { track: Track; light: boolean }) {
  const waveformRef = useRef<HTMLDivElement>(null)
  const wave = useRef<WaveSurfer | null>(null)
  const playing = usePlayback((s) => s.playing)
  const [volume, setVolume] = useState(1)
  const [loop, setLoop] = useState(false)
  const [duration, setDuration] = useState(0)
  const [position, setPosition] = useState(0)
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  useEffect(() => {
    let live = true
    setError('')
    setStatus('loading')
    setDuration(0)
    setPosition(0)
    const ws = WaveSurfer.create({
      container: waveformRef.current!,
      height: 36,
      barWidth: 2,
      barRadius: 2,
      barGap: 2,
      normalize: true,
    })
    wave.current = ws
    let context: AudioContext | undefined
    if (track.gainDb != null) {
      try {
        context = new AudioContext()
        const gain = context.createGain()
        gain.gain.value = 10 ** (track.gainDb / 20)
        context.createMediaElementSource(ws.getMediaElement()).connect(gain).connect(context.destination)
        void context.resume().catch(() => {
          if (live) setError('Không bật được âm thanh. Hãy kiểm tra quyền phát.')
        })
      } catch {
        void context?.close()
        ws.destroy()
        wave.current = null
        setError('Trình duyệt chưa hỗ trợ cân độ lớn.')
        return
      }
    }
    usePlayback.setState({ player: ws })
    ws.on('play', () => usePlayback.setState({ playing: true }))
    ws.on('pause', () => usePlayback.setState({ playing: false }))
    ws.on('timeupdate', setPosition)
    ws.on('ready', (seconds) => {
      if (!live) return
      setDuration(seconds)
      if (track.startAt && track.startAt < seconds) ws.setTime(track.startAt)
      setStatus('ready')
      void ws.play().catch(() => {
        if (live) setError('Nhấn phát để nghe.')
      })
    })
    const url = trackUrl(track)
    void ws.load(url).catch(() => {
      if (!live) return
      usePlayback.setState({ player: null, playing: false })
      setStatus('failed')
      setError('Không mở được tệp âm thanh. Nhấn phát để thử lại.')
    })
    return () => {
      live = false
      ws.destroy()
      void context?.close()
      wave.current = null
    }
  }, [track])
  useEffect(() => {
    const styles = getComputedStyle(document.documentElement)
    wave.current?.setOptions({
      waveColor: styles.getPropertyValue('--border-strong').trim(),
      progressColor: styles.getPropertyValue('--gold').trim(),
    })
  }, [light, track])
  useEffect(() => {
    wave.current?.setVolume(volume)
  }, [volume, track])
  useEffect(() => {
    if (wave.current) wave.current.getMediaElement().loop = loop
  }, [loop, track])
  const play = playing ? 'Tạm dừng' : 'Phát'
  return (
    <footer aria-label="Trình phát">
      <button
        className="btn-primary round"
        title={play}
        aria-label={play}
        disabled={status === 'loading'}
        onClick={() => {
          setError('')
          usePlayback.getState().select(track)
        }}
      >
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      <div className="now min-w-0" aria-live="polite">
        <strong className="item-title block truncate" title={track.title}>
          {track.title}
        </strong>
        <small className={status === 'ready' && !error ? 'chip' : undefined}>
          {error || (status === 'loading' ? 'Đang tải…' : track.source)}
        </small>
      </div>
      <div className="wave min-w-0">
        <div ref={waveformRef} className="w-full select-none" />
        <input
          aria-label="Vị trí phát"
          type="range"
          min="0"
          max={duration}
          step="0.01"
          value={position}
          onChange={(e) => wave.current?.setTime(+e.target.value)}
        />
      </div>
      <span className="clock">
        {time(position)} / {time(duration)}
      </span>
      <button className="icon-btn" aria-label="Lặp lại" title="Lặp lại" aria-pressed={loop} onClick={() => setLoop(!loop)}>
        <Repeat />
      </button>
      <label title="Âm lượng" className="volume flex items-center gap-2">
        {volume ? <Volume2 /> : <VolumeX />}
        <input
          type="range"
          aria-label="Âm lượng"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(+e.target.value)}
        />
      </label>
      <button
        className="icon-btn"
        title="Đóng trình phát"
        aria-label="Đóng trình phát"
        onClick={() => usePlayback.getState().select(null)}
      >
        <X />
      </button>
    </footer>
  )
}
