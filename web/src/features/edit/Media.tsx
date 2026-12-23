import { clamp } from './model'
import { useRef, useEffect, type CSSProperties } from 'react'
function sync(el: HTMLMediaElement, t: number, playing: boolean) {
  const time = el.loop && el.duration ? t % el.duration : t
  if (Math.abs(el.currentTime - time) > (playing ? 0.055 : 0.002)) el.currentTime = Math.max(0, time)
  if (!playing) el.pause()
  else if (el.paused && !el.ended) void el.play().catch(() => {})
}
export function Sound({
  url,
  volume,
  at,
  playing,
  loop = false,
}: {
  url: string
  volume: number
  at: number
  playing: boolean
  loop?: boolean
}) {
  const audio = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const el = audio.current!
    el.volume = clamp(volume, 0, 1)
    sync(el, at, playing)
  }, [url, volume, at, playing])
  useEffect(() => {
    const el = audio.current!
    return () => el.pause()
  }, [])
  return <audio src={url} loop={loop} ref={audio} preload="auto" />
}
export function Insert({
  src,
  time,
  playing,
  style,
}: {
  src: string
  time: number
  playing: boolean
  style: CSSProperties
}) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => sync(ref.current!, time, playing), [src, time, playing])
  useEffect(() => {
    const el = ref.current!
    return () => el.pause()
  }, [])
  return <video muted loop playsInline src={src} ref={ref} style={style} />
}
