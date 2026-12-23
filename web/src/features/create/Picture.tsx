import { useState, useEffect, useRef } from 'react'
import { Volume2 } from 'lucide-react'
import { useApp } from '../../shell/app'
import { usePlayback } from '../../shared/Player'
import { Chooser, getSource, Segments, type Source } from '../../shared/work'
import { useVoices } from './Fields'
import type { Scene } from './model'
export function Picture({ s, edit, shot }: { s: Scene; edit: (v: Partial<Scene>) => void; shot: () => void }) {
  const [dialog, show] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const [issue, error] = useState('')
  async function choose(source: Promise<Source>) {
    show(false)
    try {
      const item = await source
      if (item.missing || item.kind === 'audio') throw Error('Hãy chọn hình hoặc video.')
      edit({
        mode: 'tep',
        ref: item.ref,
        name: item.name,
        src: item.poster ?? undefined,
      })
    } catch (e) {
      error((e as Error).message)
    }
  }
  async function upload(file: File) {
    const response = await fetch('/v1/work/sources?name=' + encodeURIComponent(file.name), {
      method: 'POST',
      body: file,
    })
    const data = await response.json()
    if (!response.ok) throw Error(data.detail)
    return data
  }
  return (
    <>
      <Segments
        className="fill"
        label="Lấy hình từ"
        items={[
          ['ve', 'Tự vẽ'],
          ['tep', 'Tệp của tôi'],
          ['web', 'Trang web'],
          ['ai', 'AI tạo'],
        ]}
        value={s.mode}
        onChange={(mode) => edit({ mode })}
      />
      {s.mode === 've' ? (
        <div className="under">
          <span className="meta">Hình được vẽ theo mô tả ở trên khi dựng.</span>
        </div>
      ) : s.mode === 'tep' ? (
        <div className="under">
          <span className="meta truncate">{s.name || 'Chưa chọn tệp'}</span>
          <button className="btn quiet" onClick={() => show(true)}>
            {s.name ? 'Đổi tệp' : 'Chọn tệp'}
          </button>
        </div>
      ) : s.mode === 'web' ? (
        <div className="paste" style={{ marginTop: 8 }}>
          <input
            className="field"
            aria-label="Link trang web"
            placeholder="https://…"
            value={s.link ?? ''}
            onChange={(e) => edit({ link: e.target.value })}
          />
          <button className="btn quiet" onClick={shot}>
            Chụp trang
          </button>
        </div>
      ) : (
        <div className="under">
          <span className="meta">
            Dịch vụ tạo video có thể tính phí. Studio luôn hỏi trước khi gọi. Bản nháp dùng hình phác.
          </span>
        </div>
      )}
      <input
        type="file"
        hidden
        ref={input}
        accept="image/*,video/*"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void choose(upload(file))
          e.target.value = ''
        }}
      />
      {dialog && (
        <Chooser
          onClose={() => show(false)}
          onPick={(ref) => choose(getSource(ref))}
          onFile={() => {
            show(false)
            input.current?.click()
          }}
        />
      )}
      {issue && (
        <p className="meta" role="alert">
          {issue}
        </p>
      )}
    </>
  )
}

export function Listen({ text, voice }: { text: string; voice: string }) {
  const { jobs } = useApp()
  const voices = useVoices()
  const waiting = useRef(false)
  useEffect(() => {
    const h = jobs.result.data
    if (waiting.current && h?.assets.wav && h.text === text && h.voice_id === voice) {
      waiting.current = false
      usePlayback.getState().select({
        id: h.assets.wav,
        source: 'Bản tạo',
        title: h.voice_name || voice,
      })
    }
  }, [jobs.result.data, text, voice])
  return (
    <button
      className="btn quiet"
      disabled={!!jobs.problem || jobs.busy || !text.trim() || !voices.some((v) => v.voice_id === voice)}
      onClick={() => {
        waiting.current = true
        jobs.submit({ kind: 'speak', text, voice, overrides: {} })
      }}
    >
      <Volume2 />
      Nghe thử
    </button>
  )
}
