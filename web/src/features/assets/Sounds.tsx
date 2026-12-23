import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Plus } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePlayback } from '../../shared/Player'
import { clock } from '../../shared/work'

export type AudioItem = {
  id: string
  name: string
  duration: number
  url: string
}
export type Sound = AudioItem & { category: string; use: string; gain: number }
export type Music = AudioItem & { file: string }

export function Sounds({ rows }: { rows: (Sound | Music)[] }) {
  const player = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState('')
  const [issue, setIssue] = useState('')
  function stop() {
    const audio = player.current
    player.current = null
    audio?.pause()
    audio?.removeAttribute('src')
    audio?.load()
    setPlaying('')
  }
  useEffect(() => {
    const unsubscribe = usePlayback.subscribe((state) => {
      if (state.playing) stop()
    })
    return () => {
      unsubscribe()
      stop()
    }
  }, [])
  function toggle(item: AudioItem) {
    stop()
    setIssue('')
    if (playing === item.id) return
    usePlayback.getState().select(null)
    const audio = new Audio(item.url)
    player.current = audio
    setPlaying(item.id)
    audio.onended = () => {
      if (player.current === audio) stop()
    }
    const fail = () => {
      if (player.current === audio) {
        stop()
        setIssue('Không phát được tệp âm thanh.')
      }
    }
    audio.onerror = fail
    void audio.play().catch(fail)
  }
  return (
    <>
      {issue && (
        <p role="alert" className="warn">
          {issue}
        </p>
      )}
      <div className="sounds">
        {rows.map((item) => {
          const on = item.id === playing
          const action = on ? 'Dừng' : 'Nghe'
          const title = 'use' in item ? item.use : item.name
          return (
            <div key={item.id} className="sound">
              <button
                className="icon-btn"
                data-active={on}
                title={action}
                aria-label={action + ': ' + title}
                onClick={() => toggle(item)}
              >
                {on ? <Pause /> : <Play />}
              </button>
              <div className="min-w-0 wrap-anywhere">
                <p>{title}</p>
                <span className="meta">{'file' in item ? item.file : item.category + ' · ' + item.id}</span>
              </div>
              <span className="clock">
                {'file' in item
                  ? clock(Math.round(item.duration))
                  : item.duration.toFixed(1).replace('.', ',') + 's'}
              </span>
            </div>
          )
        })}
      </div>
    </>
  )
}

export function AddMusic({ onAdded }: { onAdded: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const client = useQueryClient()
  const upload = useMutation({
    mutationFn: async (file: File) => {
      const res = await fetch('/v1/shelf/music?name=' + encodeURIComponent(file.name), {
        method: 'POST',
        body: file,
      })
      if (!res.ok) throw new Error((await res.json()).detail || 'Không thêm được nhạc.')
    },
    onSuccess: async () => {
      if (input.current) onAdded()
      await client.invalidateQueries({ queryKey: ['shelf'] })
    },
  })
  return (
    <>
      <input
        type="file"
        hidden
        ref={input}
        accept=".mp3,.wav,.m4a,.ogg,.flac"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) upload.mutate(file)
          e.target.value = ''
        }}
      />
      <button
        className="btn quiet"
        disabled={upload.isPending}
        style={{ marginTop: 16 }}
        onClick={() => input.current?.click()}
      >
        <Plus />
        Thêm nhạc của tôi
      </button>
      {upload.error && (
        <p role="alert" className="warn">
          {upload.error.message}
        </p>
      )}
    </>
  )
}
