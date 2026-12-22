import { displayScript } from '../../shared/display'
import { useState } from 'react'
import { AudioLines, Mic, Settings2, X } from 'lucide-react'
import * as Popover from '@radix-ui/react-popover'
import { useQuery } from '@tanstack/react-query'
import { api, presets, shortName, type Voice, type Config, type Settings, type Preview } from '../../shared/api'
import { Listen } from '../../shared/Player'
import { FieldSelect } from '../../shared/FieldSelect'
import { go } from '../../shell/route'
import { describe, type Jobs } from '../../shared/jobs'

function Reading({ voice, text }: { voice: string; text: string }) {
  const preview = useQuery({
    queryKey: ['preview', voice, text],
    queryFn: () => api<Preview>('text/preview', { voice, text }),
    enabled: false,
    gcTime: 0,
  })
  return (
    <>
      <button
        className="tool"
        disabled={!text.trim() || preview.isFetching}
        onClick={() => preview.refetch()}
      >
        {preview.isFetching ? 'Đang chuẩn hóa…' : 'Xem cách đọc'}
      </button>
      {preview.error && (
        <p role="alert" className="warn">
          {preview.error.message}
        </p>
      )}
      {preview.data && (
        <div aria-live="polite">
          <p className="whitespace-pre-wrap">{displayScript(preview.data.normalized)}</p>
          <ol className="list-decimal pl-5">
            {preview.data.chunks.map((c) => (
              <li key={c.index}>
                <small>{{ vi: 'Việt', en: 'Anh', mixed: 'Song ngữ' }[c.lang]}</small>{' '}
                {displayScript(c.normalized_text)}
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  )
}

export function FloatingGenerateBox({
  voice,
  jobs,
  text,
  edit,
  guiding,
  guide,
}: {
  voice?: Voice
  jobs: Jobs
  text: string
  edit: (text: string) => void
  guiding: boolean
  guide: () => void
}) {
  const id = voice?.voice_id
  const config = useQuery({
    queryKey: ['config', id],
    enabled: !!id,
    queryFn: () => api<Config>('voices/' + encodeURIComponent(id!) + '/config'),
  })
  // Generate keys this component by voice. Keep only explicit edits across remounts.
  const draftKey = 'viv.draft.overrides.' + id
  const [changes, setChanges] = useState<Partial<Settings>>(() => {
    try {
      const saved = id && JSON.parse(sessionStorage.getItem(draftKey) ?? 'null')
      return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
    } catch {
      return {}
    }
  })
  function update(next: Partial<Settings>) {
    setChanges(next)
    if (Object.keys(next).length) sessionStorage.setItem(draftKey, JSON.stringify(next))
    else sessionStorage.removeItem(draftKey)
  }
  // The card's pause scale only applies to Studio (default_pause_scale).
  const settings = config.data
    ? {
        ...config.data,
        pause_scale:
          changes.style_preset && changes.style_preset !== 'studio' ? 1 : config.data.pause_scale,
        ...changes,
      }
    : null
  const created = jobs.result.data
  const audio = created?.assets.mp3 || created?.assets.wav
  const problem =
    jobs.problem ||
    (!id
      ? 'Chọn một giọng để bắt đầu.'
      : config.error
        ? 'Không tải được cấu hình giọng.'
        : !settings
          ? 'Đang tải cấu hình…'
          : '')
  const blocked = jobs.busy || !!jobs.problem || (!!id && (!settings || !!config.error))
  const missing = !text.trim() ? 'script' : !id ? 'voice-search' : null
  const hint = guiding && !blocked && missing
  const notice = jobs.offline || (hint && !id) ? '' : problem
  const current = jobs.current
  const progress = current
    ? describe(current)
    : jobs.busy
      ? 'Đang nối với hàng đợi…'
      : jobs.issue || (jobs.last && describe(jobs.last))
  return (
    <section className="composer" aria-label="Soạn lời">
      <div className="flex items-center gap-2">
        <Mic />
        <strong className="truncate" title={voice?.display_name}>
          {voice ? shortName(voice) : 'Chọn giọng'}
        </strong>
        <small className="shrink-0 max-sm:hidden">· Tiếng Việt</small>
        <small className="ml-auto shrink-0">{text.length.toLocaleString('vi-VN')} ký tự</small>
        <button
          className="meta compare-link shrink-0 px-2"
          disabled={!id || !text.trim()}
          title={!text.trim() ? 'Nhập lời đọc để so A/B' : 'So hai bản cùng lời'}
          onClick={() => id && go('so-ab', { voice: id })}
        >
          So A/B
        </button>
      </div>
      <textarea
        id="script"
        name="script"
        aria-label="Lời đọc"
        lang="vi"
        rows={2}
        autoComplete="off"
        value={text}
        onChange={(e) => edit(e.target.value)}
        placeholder="Nhập lời đọc…"
      />
      <div className="controls flex items-center gap-2">
        <FieldSelect
          aria-label="Phong cách"
          disabled={!settings}
          value={settings?.style_preset ?? ''}
          onChange={(e) =>
            update({ ...changes, style_preset: e.target.value as Settings['style_preset'] })
          }
        >
          {!settings && <option value="">Phong cách</option>}
          {Object.entries(presets).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </FieldSelect>
        <FieldSelect
          aria-label="Tốc độ"
          disabled={!settings}
          value={settings?.tempo ?? ''}
          onChange={(e) => update({ ...changes, tempo: +e.target.value })}
        >
          {!settings && <option value="">Tốc độ</option>}
          {[...new Set([0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.2, 1.25, settings?.tempo ?? 1])]
            .sort((a, b) => a - b)
            .map((s) => (
              <option key={s} value={s}>
                {s.toLocaleString('vi-VN')}×
              </option>
            ))}
        </FieldSelect>
        <Popover.Root>
          <Popover.Trigger
            className="tool"
            title="Cách đọc và thông số"
            aria-label="Cách đọc và thông số"
            disabled={!settings}
          >
            <Settings2 />
          </Popover.Trigger>
          {settings && id && (
            <Popover.Portal>
              <Popover.Content
                className="panel details"
                aria-label="Thông số giọng"
                side="top"
                sideOffset={8}
                collisionPadding={12}
              >
                <div className="flex items-center justify-between">
                  <strong>Thông số giọng</strong>
                  <Popover.Close aria-label="Đóng">
                    <X />
                  </Popover.Close>
                </div>
                <label>
                  Mô hình
                  <FieldSelect
                    name="engine"
                    value={settings.engine}
                    onChange={(e) => update({ ...changes, engine: e.target.value as Settings['engine'] })}
                  >
                    <option value="vieneu">VieNeu</option>
                    <option value="voxcpm2">VoxCPM2</option>
                  </FieldSelect>
                </label>
                <label>
                  Hệ số nghỉ{' '}
                  <input
                    type="range"
                    min={Math.min(0.1, settings.pause_scale)}
                    max={Math.max(2, settings.pause_scale)}
                    step=".05"
                    value={settings.pause_scale}
                    onChange={(e) => update({ ...changes, pause_scale: +e.target.value })}
                  />
                  {settings.pause_scale.toLocaleString('vi-VN')}
                </label>
                <label>
                  Số bản thử mỗi câu
                  <FieldSelect
                    value={settings.candidates_per_chunk}
                    onChange={(e) => update({ ...changes, candidates_per_chunk: +e.target.value })}
                  >
                    {[...new Set([1, 2, 3, 4, settings.candidates_per_chunk])].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </FieldSelect>
                </label>
                <label>
                  Song ngữ
                  <FieldSelect
                    value={settings.bilingual_mode ?? 'auto_switch'}
                    onChange={(e) =>
                      update({
                        ...changes,
                        bilingual_mode: e.target.value as Settings['bilingual_mode'],
                      })
                    }
                  >
                    <option value="auto_switch">Tự chuyển</option>
                    <option value="unified_ref">Một mẫu chung</option>
                    <option value="continuation_only">Chỉ đọc nối</option>
                  </FieldSelect>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={settings.enable_asr_rerank}
                    onChange={(e) => update({ ...changes, enable_asr_rerank: e.target.checked })}
                  />
                  Kiểm tra bằng nhận dạng giọng nói
                </label>
                <button onClick={() => update({})}>Khôi phục mặc định</button>
                {voice.rights.license_warning && <p className="warn">{voice.rights.license_warning}</p>}
                <Reading voice={id} text={text} />
              </Popover.Content>
            </Popover.Portal>
          )}
        </Popover.Root>
        <button
          className="btn-primary ml-auto"
          disabled={blocked}
          aria-disabled={!blocked && missing ? true : undefined}
          aria-label="Tạo giọng"
          title={problem || (!text.trim() ? 'Nhập lời đọc để tạo giọng' : 'Tạo giọng')}
          onClick={() => {
            if (blocked) return
            if (missing) {
              guide()
              document.getElementById(missing)?.focus()
              return
            }
            if (id && config.data)
              jobs.submit({
                kind: 'speak',
                voice: id,
                text,
                overrides: changes,
              })
          }}
        >
          <AudioLines />
          Tạo<span> giọng</span>
        </button>
      </div>
      {hint && (
        <p className="meta mt-2" role="status">
          {hint === 'script' ? 'Nhập lời đọc trước.' : 'Chọn giọng trước.'}
        </p>
      )}
      {(progress || notice || jobs.cancel.error || (settings && settings.tempo > 1.12)) && (
        <div className="notice" role="status">
          {progress && <span>{progress}</span>}
          {created && audio && (
            <Listen
              track={{
                id: audio,
                source: 'Bản tạo',
                title: (voice && voice.voice_id === created.voice_id ? shortName(voice) : created.voice_name) ||
                  created.voice_id ||
                  created.job_label,
              }}
              label="bản vừa tạo"
            />
          )}
          {jobs.result.isError && <button onClick={() => jobs.result.refetch()}>Tải lại kết quả</button>}
          {jobs.control.error && <span role="alert" className="warn">{jobs.control.error.message}</span>}
          {current && (
            <button
              disabled={jobs.control.isPending || current.pause_requested}
              onClick={() => jobs.control.mutate({
                id: current.job_id, action: current.state === 'paused' ? 'resume' : 'pause',
              })}
            >
              {current.state === 'paused' ? 'Tiếp tục' : 'Tạm dừng'}
            </button>
          )}
          {jobs.cancel.error && <span className="warn">{jobs.cancel.error.message}</span>}
          {current && (
            <button
              disabled={
                jobs.cancel.isPending ||
                (jobs.cancel.isSuccess && jobs.cancel.variables === current.job_id)
              }
              onClick={() => jobs.cancel.mutate(current.job_id)}
            >
              Hủy
            </button>
          )}
          {notice && (
            <span className="warn">
              {notice}{' '}
              {(jobs.canRetry || config.error) && (
                <button onClick={() => (jobs.problem ? jobs.retry() : config.refetch())}>Thử lại</button>
              )}
            </span>
          )}
          {settings && settings.tempo > 1.12 && (
            <small>Cần nghe kiểm tra thanh điệu ở tốc độ trên 1,12×.</small>
          )}
        </div>
      )}
    </section>
  )
}
