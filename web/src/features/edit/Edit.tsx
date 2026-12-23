import { FieldSelect } from '../../shared/FieldSelect'
import { empty } from './model'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Film, Plus, X } from 'lucide-react'
import { api } from '../../shared/api'
import { go, useRoute, replaceRoute } from '../../shell/route'
import { Recent, Segments, SourcePicker, Tick, Still, facts, getSource, type Source } from '../../shared/work'
import { FileChoice, Music, Pick, useShelf } from './Fields'
const ShortsStart = lazy(() => import('./ShortsStart'))
const Shorts = lazy(() => import('./Shorts'))
const Bench = lazy(() => import('./Bench'))
type Row = {
  id: string
  title: string
  note: string
  poster: string | null
  href: string
}

export default function Edit() {
  const { params } = useRoute()
  const id = params.get('ban')
  return (
    <Suspense fallback={null}>
      {id ? <Bench key={id} id={id} /> : params.get('shorts') ? <Shorts /> : <Start params={params} />}
    </Suspense>
  )
}
function Start({ params }: { params: URLSearchParams }) {
  const type = params.get('loai') || 'chinh'
  const ref = params.get('tep')
  const [value, setValue] = useState<Source | null>(null)
  const [clips, setClips] = useState<Source[]>([])
  const [choose, setChoose] = useState('')
  const [reference, setRef] = useState<Source>()
  const [music, setMusic] = useState('')
  const [custom, setCustom] = useState('')
  const [length, setLength] = useState('12')
  const [mode, setMode] = useState('nhac')
  const [chosenAspect, setAspect] = useState<string>()
  const [profile, setProfile] = useState('')
  const [chosenCut, setCut] = useState<boolean>(),
    [chosenCaptions, setCaptions] = useState<boolean>(),
    [chosenSfx, setSfx] = useState<boolean>()
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const shelf = useShelf()
  const recent = useQuery({
    queryKey: ['edit-recent'],
    queryFn: () => api<Row[]>('edit/sessions'),
  })
  const selected = useQuery({
    queryKey: ['edit-file', ref],
    enabled: !!ref,
    queryFn: async () => {
      const [row] = await api<Row[]>('edit/sessions?source=' + encodeURIComponent(ref!))
      return row ? { id: row.id } : { file: await getSource(ref!) }
    },
  })
  useEffect(() => {
    if (ref && selected.data?.id) {
      history.replaceState({ workFrom: history.state?.workFrom }, '')
      replaceRoute('bien-tap', new URLSearchParams({ ban: selected.data.id }))
    }
  }, [ref, selected.data])
  const source = ref ? selected.data?.file : value
  const fromLibrary = source?.ref.startsWith('video:') ?? false
  const cut = chosenCut ?? !fromLibrary
  const captions = chosenCaptions ?? !fromLibrary
  const sfx = chosenSfx ?? !fromLibrary
  const aspect =
    chosenAspect ??
    (fromLibrary && source?.width && source.height
      ? source.width === source.height
        ? '1:1'
        : source.width > source.height
          ? '16:9'
          : '9:16'
      : '9:16')
  const off = !source || source.missing || busy
  const song = music || (shelf.music[0] ? 'music:' + shelf.music[0].file : '')
  function update(key: string, v: string) {
    const next = new URLSearchParams(params)
    if (v) next.set(key, v)
    else next.delete(key)
    replaceRoute('bien-tap', next)
  }
  async function start() {
    setBusy(true)
    setError('')
    try {
      const body =
        type === 'ghep'
          ? {
              sources: clips.map((s) => s.ref),
              mode,
              music: song,
              reference: reference?.ref,
              length: Number(length),
            }
          : {
              source: source?.ref,
              aspect,
              profile: profile || shelf.profiles[0]?.id,
              cut_silence: cut,
              captions,
              sfx,
            }
      const { id } = await api<{ id: string }>('edit/sessions', body)
      go('bien-tap', { ban: id })
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="work" aria-label="Biên tập">
      <div className="work-scroll">
        <div className="start">
          <section className="start-form">
            <Segments
              items={[
                ['chinh', 'Chỉnh video'],
                ['shorts', 'Cắt Shorts'],
                ['ghep', 'Ghép clip'],
              ]}
              value={type}
              onChange={(v) => update('loai', v)}
              className="inline"
              label="Loại việc"
            />
            {type === 'shorts' ? (
              <ShortsStart />
            ) : type === 'ghep' ? (
              <>
                <h1>Ghép những clip nào?</h1>
                {clips.length ? (
                  <>
                    <div className="sources">
                      {clips.map((s, i) => (
                        <div className="source" key={i}>
                          <Still src={s.poster} />
                          <div className="min-w-0">
                            <strong title={s.name}>{s.name}</strong>
                            <span className="meta">{facts({ ...s, size: null })}</span>
                          </div>
                          <button
                            className="icon-btn"
                            title="Bỏ clip"
                            aria-label="Bỏ clip"
                            onClick={() => setClips(clips.filter((_, j) => j !== i))}
                          >
                            <X />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div>
                      <button className="btn quiet" onClick={() => setChoose('clip')}>
                        <Plus />
                        Thêm clip
                      </button>
                    </div>
                  </>
                ) : (
                  <SourcePicker many value={null} onChange={(s) => s && setClips((prev) => [...prev, s])} />
                )}
                <div>
                  <span className="label">Cắt theo</span>
                  <Segments
                    label="Cắt theo"
                    className="inline"
                    items={[
                      ['nhac', 'Nhịp nhạc'],
                      ['mau', 'Nhịp video mẫu'],
                    ]}
                    value={mode}
                    onChange={setMode}
                  />
                </div>
                <div className="start-fields">
                  {mode === 'nhac' ? (
                    <Music
                      value={song}
                      shelf={shelf}
                      custom={custom}
                      change={(v, s) => {
                        setMusic(v)
                        setCustom(s?.name || '')
                      }}
                    />
                  ) : (
                    <div>
                      <span className="label">Video mẫu</span>
                      <button className="btn quiet" onClick={() => setChoose('reference')}>
                        <Film />
                        {reference?.name || 'Chọn video mẫu'}
                      </button>
                    </div>
                  )}
                  <Pick
                    name="Độ dài"
                    value={length}
                    onChange={setLength}
                    items={['12', '20', '30'].map((t) => [t, 'Khoảng ' + t + ' giây'])}
                  />
                </div>
                <div className="start-actions">
                  <button
                    className="btn-primary"
                    disabled={busy || !clips.length || (mode === 'mau' ? !reference : !song)}
                    onClick={start}
                  >
                    Ghép và mở Bàn dựng
                  </button>
                </div>
                {choose && (
                  <FileChoice
                    accept="video/*"
                    close={() => setChoose('')}
                    onPick={(s) => (choose === 'clip' ? setClips([...clips, s]) : setRef(s))}
                  />
                )}
              </>
            ) : (
              <>
                <h1>Chỉnh video nào?</h1>
                <SourcePicker
                  storageKey="fetch:bien-tap"
                  value={source ?? null}
                  onChange={(v) => {
                    if (ref) update('tep', '')
                    setValue(v)
                  }}
                />
                <fieldset disabled={off}>
                  <legend className="label">Làm sẵn giúp bạn</legend>
                  <Tick
                    title="Cắt khoảng lặng"
                    note="Bỏ chỗ ngừng nói, giữ nhịp tự nhiên"
                    checked={cut}
                    onChange={setCut}
                  />
                  <Tick
                    title="Tạo phụ đề"
                    note="Nghe và chép lời trên máy, sửa lại được sau"
                    checked={captions}
                    onChange={setCaptions}
                  />
                  <Tick
                    title="Thêm âm thanh chuyển cảnh"
                    note={shelf.sounds.length ? 'Chọn từ ' + shelf.sounds.length + ' âm thanh có sẵn' : ''}
                    checked={sfx}
                    onChange={setSfx}
                  />
                </fieldset>
                <div className="start-fields">
                  <div>
                    <span className="label">Khung hình</span>
                    <Segments
                      className="fill"
                      value={aspect}
                      onChange={setAspect}
                      label="Khung hình"
                      items={[
                        ['9:16', 'Dọc 9:16'],
                        ['16:9', 'Ngang 16:9'],
                        ['1:1', 'Vuông 1:1'],
                      ]}
                    />
                  </div>
                  {shelf === empty ? (
                    <label>
                      <span className="label">Kiểu dựng</span>
                      <FieldSelect className="wide" disabled>
                        <option>Đang tải…</option>
                      </FieldSelect>
                    </label>
                  ) : (
                    <Pick
                      name="Kiểu dựng"
                      value={profile || shelf.profiles[0]?.id || ''}
                      onChange={setProfile}
                      items={shelf.profiles.map((p) => [p.id, p.name])}
                    />
                  )}
                </div>
                <div className="start-actions">
                  <button className="btn-primary" disabled={off} onClick={start}>
                    Mở Bàn dựng
                  </button>
                  <span className="meta">Video gốc được giữ nguyên.</span>
                </div>
              </>
            )}
            {(error || selected.error) && <p role="alert">{error || selected.error?.message}</p>}
          </section>
          <Recent
            title="Gần đây"
            loading={recent.isPending}
            retry={recent.error ? () => void recent.refetch() : undefined}
            rows={(Array.isArray(recent.data) ? recent.data : []).map((r) => ({
              name: r.title,
              note: r.note,
              src: r.poster,
              to: r.href,
            }))}
            empty="Video bạn chỉnh sẽ nằm ở đây để làm tiếp."
          />
        </div>
      </div>
    </main>
  )
}
