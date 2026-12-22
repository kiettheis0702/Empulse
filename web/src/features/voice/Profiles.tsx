import { useState } from 'react'
import { Heart, Search, ShieldCheck, ShieldQuestion, Check, SlidersHorizontal } from 'lucide-react'
import * as Popover from '@radix-ui/react-popover'
import { cardNames, matches, rightsLabel, type Voice } from '../../shared/api'
import { FieldSelect } from '../../shared/FieldSelect'
import { LoadFailure } from '../../shell/PageState'
import { useApp } from '../../shell/app'
import { Listen } from '../../shared/Player'

const statusLabels = { draft: 'Bản nháp', tested: 'Đã thử', approved: 'Đã duyệt', retired: 'Ngừng dùng' }
function favorites(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem('viv.favorites') ?? '[]')
    if (Array.isArray(ids)) return ids
  } catch {
    /* Ignore invalid preferences. */
  }
  return []
}
export function ProfileList({
  voices,
  selected,
  onSearch,
  choose,
  loading,
  error,
  retry,
}: {
  voices: Voice[]
  selected?: Voice
  onSearch: () => void
  choose: (v: Voice) => void
  loading: boolean
  error: Error | null
  retry: () => void
}) {
  const { jobs } = useApp()
  const [q, search] = useState('')
  const [region, setRegion] = useState('')
  const [rights, setRights] = useState('')
  const [consent, setConsent] = useState('')
  const [liked, setLiked] = useState(favorites)
  const [only, setOnly] = useState(false)
  const [retired, include] = useState(false)
  const names = cardNames(voices)
  const list = voices.filter(
    (v) =>
      (retired || v.status !== 'retired' || q.trim()) &&
      matches(v, q) &&
      (!only || liked.includes(v.voice_id)) &&
      (!region || v.accent === region) &&
      (!rights || v.rights.commercial_ok === (rights === 'commercial')) &&
      (!consent || v.rights.rights_confirmed === (consent === 'confirmed')),
  )
  function toggle(id: string) {
    const next = liked.includes(id) ? liked.filter((v) => v !== id) : [...liked, id]
    setLiked(next)
    localStorage.setItem('viv.favorites', JSON.stringify(next))
  }
  const filters = [region, rights, consent, retired].filter(Boolean).length
  const reset = () => {
    setRegion('')
    setRights('')
    setConsent('')
    include(false)
    search('')
    setOnly(false)
  }
  return (
    <>
      <header className="flex items-center gap-2">
        <h1 translate="no">
          ViVoice <span>Studio</span>
        </h1>
        <label className="search flex items-center min-w-0 gap-2">
          <Search />
          <input
            id="voice-search"
            name="voice"
            aria-label="Tìm giọng"
            autoComplete="off"
            type="search"
            placeholder="Tìm giọng…"
            value={q}
            onChange={(e) => {
              search(e.target.value)
              onSearch()
            }}
          />
        </label>
        <button
          className="tool"
          aria-pressed={only}
          title="Chỉ hiện yêu thích"
          aria-label="Chỉ hiện yêu thích"
          onClick={() => setOnly(!only)}
        >
          <Heart fill={only ? 'currentColor' : 'none'} />
        </button>
        <Popover.Root>
          <Popover.Trigger className="tool" title="Lọc giọng" aria-label="Lọc giọng" data-active={!!filters}>
            <SlidersHorizontal />
            {filters || null}
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              className="panel"
              align="end"
              sideOffset={8}
              collisionPadding={12}
              aria-label="Bộ lọc giọng"
            >
              <strong>{list.length} giọng</strong>
              <label>
                Vùng giọng
                <FieldSelect value={region} onChange={(e) => setRegion(e.target.value)}>
                  <option value="">Mọi vùng</option>
                  {[...new Set(voices.map((v) => v.accent).filter(Boolean))].sort().map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </FieldSelect>
              </label>
              <label>
                Quyền sử dụng
                <FieldSelect value={rights} onChange={(e) => setRights(e.target.value)}>
                  <option value="">Mọi quyền</option>
                  <option value="commercial">Thương mại</option>
                  <option value="noncommercial">Phi thương mại</option>
                </FieldSelect>
              </label>
              <label>
                Đồng ý của người đọc
                <FieldSelect value={consent} onChange={(e) => setConsent(e.target.value)}>
                  <option value="">Tất cả</option>
                  <option value="confirmed">Đã xác nhận</option>
                  <option value="pending">Chưa xác nhận</option>
                </FieldSelect>
              </label>
              <label>
                <input type="checkbox" checked={retired} onChange={(e) => include(e.target.checked)} />
                Hiện giọng ngừng dùng
              </label>
              <button className="tool" onClick={reset}>
                Xóa bộ lọc
              </button>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </header>
      <div className="profiles flex-1 min-h-0 overflow-y-auto" aria-label="Danh sách giọng">
        {loading ? (
          <p role="status">Đang tải giọng…</p>
        ) : error && jobs.offline ? (
          <LoadFailure />
        ) : error ? (
          <p role="alert">
            {error.message} <button onClick={retry}>Thử lại</button>
          </p>
        ) : !list.length ? (
          <p>
            Không tìm thấy giọng. <button onClick={reset}>Xóa bộ lọc</button>
          </p>
        ) : null}
        <div className="grid gap-3">
          {list.map((v) => {
            const id = v.voice_id,
              selectedVoice = id === selected?.voice_id,
              fav = liked.includes(id)
            const sample = v.samples.find((s) => s.kind === 'prompt') ?? v.samples[0]
            const name = names.get(id) ?? id
            const meta = [
              v.engine_default === 'vieneu' ? 'VieNeu' : 'VoxCPM2',
              v.accent || 'Chưa rõ vùng',
              statusLabels[v.status],
            ].join(' · ')
            const rights = [rightsLabel(v), v.rights.license_warning].filter(Boolean).join(' · ')
            const Shield = v.rights.rights_confirmed ? ShieldCheck : ShieldQuestion
            return (
              <article className="surface voice" key={id} data-selected={selectedVoice}>
                <button
                  className="selectVoice"
                  aria-pressed={selectedVoice}
                  title={v.display_name || name}
                  onClick={() => choose(v)}
                >
                  <span className="flex items-start gap-2">
                    <strong className="item-title line-clamp-2" title={v.display_name || name}>
                      {name}
                    </strong>
                    {selectedVoice && <Check className="check" />}
                  </span>
                  <span className="voice-meta meta">
                    <span className="truncate" title={meta}>{meta}</span>
                    <span
                      className="rights"
                      data-state={v.rights.rights_confirmed ? 'confirmed' : undefined}
                      role="img"
                      aria-label={rights}
                      title={rights}
                    >
                      <Shield aria-hidden="true" />
                    </span>
                  </span>
                </button>
                <div className="actions flex items-center justify-end">
                  <Listen
                    className="icon-btn"
                    track={sample ? { id: sample.asset_id, title: name, source: 'Mẫu gốc' } : null}
                    label={'mẫu ' + name}
                  />
                  <button
                    className="icon-btn"
                    aria-label={'Yêu thích ' + name}
                    title={fav ? 'Bỏ yêu thích' : 'Yêu thích'}
                    aria-pressed={fav}
                    onClick={() => toggle(id)}
                  >
                    <Heart fill={fav ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </>
  )
}
