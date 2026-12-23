import { lookFilter } from '../../shared/work/LookFilters'
import { useEffect, useRef, useState } from 'react'
import { Play, Trash2, Captions } from 'lucide-react'
import { api } from '../../shared/api'
import { clock, secs, Tick, Dial, Segments, type Source } from '../../shared/work'
import { changeFilm, drag, effects, replace, type Assets, type Clip, type Project, type Shelf } from './model'
import { Music, Pick } from './Fields'

import { Cues, words } from './Cues'
import { usePlayback } from '../../shared/Player'
interface Props {
  pending: string[]
  transcribe: () => void
  transcribing: boolean
  stop: () => void
  playing: boolean
  path: string
  p: Project
  c?: Clip
  now: number
  assets: Assets
  shelf: Shelf
  panel: string
  setPanel: (x: string) => void
  change: (p: Project) => void
  seek: (t: number) => void
  remove: () => void
  choose: () => void
  register: (s: Source) => void
}
function Time({ name, text, apply }: { name: string; text: string; apply: (v: number) => void }) {
  const [raw, set] = useState<string>()
  return (
    <label>
      <span className="label">{name}</span>
      <input
        className="field wide"
        value={raw ?? text}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
        onBlur={() => {
          if (raw === undefined) return
          const value = raw
            .replace(',', '.')
            .split(':')
            .reduce((n, v) => 60 * n + parseFloat(v), 0)
          set(undefined)
          if (Number.isFinite(value)) apply(value)
        }}
      />
    </label>
  )
}
export function Properties(props: Props) {
  const { p, c, panel, setPanel, assets, shelf, change, now, seek } = props
  function music(v: string, s?: Source) {
    if (s) props.register(s)
    change({ ...p, music_path: v })
  }
  const song = (
    <Music shelf={shelf} value={p.music_path} change={music} allowNone custom={assets[p.music_path]?.name} />
  )
  const gain = (
    <Volume
      name={panel === 'phong-cach' ? 'Âm lượng nhạc' : 'Âm lượng'}
      value={p.music_volume}
      change={(music_volume) => change({ ...p, music_volume })}
    />
  )
  const source = assets[p.source]
  const doc = useRef(props)
  doc.current = props
  const [editCue] = useState(() => (i: number, text: string) => {
    const { change, p } = doc.current
    change({ ...p, captions: replace(p.captions, i, words(p.captions[i], text)) })
  })
  return (
    <aside className="side" aria-label="Thuộc tính">
      <Segments
        label="Thuộc tính"
        className="fill"
        items={[
          ['doan', 'Đang chọn'],
          ['phu-de', 'Phụ đề'],
          ['phong-cach', 'Phong cách'],
        ]}
        value={panel}
        onChange={setPanel}
      />
      <div className="side-body">
        <div className="props">
          {panel === 'phu-de' ? (
            <>
              <Pick
                name="Kiểu chữ"
                value={p.caption_style}
                items={shelf.captions.map((x) => [x.id, x.name])}
                onChange={(caption_style) => change({ ...p, caption_style })}
              />
              {p.captions.length ? (
                <Cues
                  cues={p.captions}
                  active={p.captions.findIndex((c) => now >= c.t0 && now < c.t1)}
                  seek={seek}
                  onChange={editCue}
                />
              ) : (
                <div>
                  <p className="meta">
                    {p.has_audio ? 'Bản dựng này chưa có phụ đề.' : 'Video này không có tiếng.'}
                  </p>
                  <div className="under">
                    <button
                      className="btn quiet"
                      disabled={!p.has_audio || props.transcribing}
                      onClick={props.transcribe}
                    >
                      <Captions />
                      Tạo phụ đề
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : panel === 'phong-cach' ? (
            <>
              <div>
                <span className="label">Màu</span>
                <div className="looks">
                  {shelf.looks.map((x) => (
                    <button
                      key={x.id}
                      className="look"
                      aria-pressed={p.lut === x.id}
                      onClick={() => change({ ...p, lut: x.id })}
                    >
                      <span className="still">
                        <video
                          muted
                          preload="metadata"
                          poster={source?.poster}
                          src={
                            source?.url && !props.pending.includes(p.source)
                              ? source.url + '#t=0.01'
                              : undefined
                          }
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: '12% 50%',
                            filter: lookFilter(x),
                          }}
                        />
                      </span>
                      {x.name}
                    </button>
                  ))}
                </div>
              </div>
              {song}
              {gain}
              <label>
                <span className="label">Chữ lớn sau lưng người nói, trong 2,4 giây đầu</span>
                <input
                  className="field wide"
                  placeholder="Để trống nếu không dùng"
                  value={p.hook_behind_text}
                  onChange={(e) => change({ ...p, hook_behind_text: e.target.value })}
                />
              </label>
              <Tick
                title="Tối bốn góc"
                checked={p.vignette}
                onChange={(vignette) => change({ ...p, vignette })}
              />
            </>
          ) : c ? (
            <Selected key={c.lane + c.i} {...props} c={c}>
              {song}
              {gain}
            </Selected>
          ) : (
            <p className="meta">Bấm một đoạn trên dòng thời gian để chỉnh.</p>
          )}
        </div>
      </div>
    </aside>
  )
}
function Volume({ name, value, change }: { name: string; value: number; change: (v: number) => void }) {
  return (
    <Dial
      name={name}
      value={Math.round(value * 100)}
      display={Math.round(value * 100) + '%'}
      onChange={(v) => change(v / 100)}
    />
  )
}
function Selected({
  c,
  p,
  path,
  assets,
  shelf,
  change,
  remove,
  choose,
  children,
  stop,
  playing,
}: Props & { c: Clip; children: React.ReactNode }) {
  const { lane, i } = c
  const s = p.segments[i],
    b = p.brolls[i],
    t = p.callouts[i],
    fx = p.vfx_cues[i],
    sound = p.sfx_cues[i]
  const audio = useRef<HTMLAudioElement>()
  useEffect(() => {
    if (playing) audio.current?.pause()
  }, [playing])
  const current = useRef(p)
  current.current = p
  const [error, setError] = useState('')
  useEffect(
    () => () => {
      audio.current?.pause()
    },
    [],
  )
  const shift = (edge: 'move' | 'right', d: number) => change(drag(p, c, edge, d, assets))
  const film = (patch: Partial<typeof s>) => change(changeFilm(p, i, patch))
  async function auto(on: boolean) {
    if (!on) return film({ auto_focus: false })
    try {
      const { x } = await api<{ x: number }>(
        path +
          '/focus?' +
          new URLSearchParams({
            ref: s.source || p.source,
            at: String((s.start + s.end) / 2),
          }),
      )
      if (current.current === p) film({ auto_focus: true, focus_x: x })
    } catch (e) {
      setError((e as Error).message)
    }
  }
  const update = (patch: Partial<typeof t>) => change({ ...p, callouts: replace(p.callouts, i, patch) })
  const entry = shelf.sounds.find((x) => x.id === sound?.sfx_id)
  return (
    <>
      <h2>{c.title}</h2>
      <div className="pair">
        <Time
          name="Bắt đầu"
          text={clock(c.start).replace(/^([^,]+)$/, '$1,0')}
          apply={(v) => shift('move', v - c.start)}
        />
        <Time name="Dài" text={secs(c.duration)} apply={(v) => shift('right', v - c.duration)} />
      </div>
      {lane === 'film' ? (
        <>
          <Pick
            name="Chuyển sang đoạn sau"
            items={[
              ['cut', 'Cắt thẳng'],
              ['smoothleft', 'Lướt sang trái'],
              ['fade', 'Mờ dần'],
            ]}
            value={s.transition}
            onChange={(transition) =>
              film({
                transition,
                transition_duration: transition === 'cut' ? 0 : 0.25,
              })
            }
          />
          <Dial
            name="Tốc độ"
            value={s.speed}
            min={0.25}
            max={4}
            step={0.05}
            display={s.speed.toLocaleString('vi-VN', { minimumFractionDigits: 1 }) + '×'}
            onChange={(speed) => {
              if ((s.end - s.start) / speed >= 0.2) film({ speed, speed_ramp: 'none' })
            }}
          />
          <Dial
            name="Phóng to"
            min={100}
            max={140}
            value={Math.round(s.zoom * 100)}
            display={Math.round(s.zoom * 100) + '%'}
            onChange={(v) => film({ zoom: v / 100, motion: 'static' })}
          />
          <Volume
            name="Khung lấy hình, trái sang phải"
            value={s.focus_x}
            change={(focus_x) => film({ focus_x, auto_focus: false })}
          />
          <Tick title="Tự bám theo mặt người nói" checked={!!s.auto_focus} onChange={auto} />
        </>
      ) : lane === 'insert' ? (
        <>
          <Pick
            name="Bố cục"
            items={[
              ['fullscreen', 'Toàn khung'],
              ['split_top', 'Nửa trên, giữ người nói bên dưới'],
              ['pip_card', 'Thẻ nổi'],
            ]}
            value={b.mode}
            onChange={(mode) => change({ ...p, brolls: replace(p.brolls, i, { mode }) })}
          />
          <div className="under">
            <span className="meta">{assets[b.path]?.name}</span>
            <button className="btn quiet" onClick={choose}>
              Đổi tệp
            </button>
          </div>
        </>
      ) : lane === 'text' ? (
        <>
          <label>
            <span className="label">Dòng chính</span>
            <input
              className="field wide"
              value={t.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </label>
          <label>
            <span className="label">Dòng phụ</span>
            <input
              className="field wide"
              value={t.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
            />
          </label>
          <Pick
            name="Kiểu khung"
            items={[
              ['glass-gold', 'Kính viền vàng'],
              ['alert-red', 'Cảnh báo đỏ'],
              ['clean-pill', 'Viên thuốc gọn'],
              ['emerald-win', 'Xanh lá'],
            ]}
            value={t.style}
            onChange={(style) => update({ style })}
          />
        </>
      ) : lane === 'fx' ? (
        <>
          <Pick
            name="Hiệu ứng"
            items={effects}
            value={fx.effect}
            onChange={(effect) => change({ ...p, vfx_cues: replace(p.vfx_cues, i, { effect }) })}
          />
          <Volume
            name="Độ mạnh"
            value={fx.intensity}
            change={(intensity) => change({ ...p, vfx_cues: replace(p.vfx_cues, i, { intensity }) })}
          />
        </>
      ) : lane === 'sfx' ? (
        <>
          <Pick
            name="Âm thanh"
            items={shelf.sounds.map((x) => [x.id, x.name])}
            value={sound.sfx_id}
            onChange={(sfx_id) =>
              change({
                ...p,
                sfx_cues: replace(p.sfx_cues, i, { sfx_id, duration: 0 }),
              })
            }
          />
          <div className="under" style={{ margin: 0 }}>
            <button
              disabled={!entry}
              className="btn quiet"
              onClick={() => {
                audio.current?.pause()
                stop()
                usePlayback.getState().player?.pause()
                const a = (audio.current = new Audio(entry?.url))
                a.volume = sound.gain
                void a.play().catch((e) => setError(e.message))
              }}
            >
              <Play />
              Nghe thử
            </button>
          </div>
          <Volume
            name="Âm lượng"
            value={sound.gain}
            change={(gain) => change({ ...p, sfx_cues: replace(p.sfx_cues, i, { gain }) })}
          />
        </>
      ) : (
        children
      )}
      {error && <p role="alert">{error}</p>}
      <div>
        <button className="btn quiet" onClick={remove}>
          <Trash2 />
          Xóa khỏi bàn dựng
        </button>
      </div>
    </>
  )
}
