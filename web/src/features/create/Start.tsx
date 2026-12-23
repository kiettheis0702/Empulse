import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Sparkles } from 'lucide-react'
import { api } from '../../shared/api'
import { Recent, Segments, SourcePicker, TaskCard, secs, useJobs, type Source, type Job } from '../../shared/work'
import { FieldSelect } from '../../shared/FieldSelect'
import { go, replaceRoute } from '../../shell/route'
import { savedVoice, useApp } from '../../shell/app'
import { Duration, useVoices, VoiceField } from './Fields'
import type { Session } from './model'

type Row = {
  name: string
  note: string
  src?: string
  step: string
  slug: string
}
type Rhythm = {
  duration: number
  aspect: string
  beats: { seconds: number; image: string }[]
}
type Template = { id: string; name: string }

export default function Start({ params }: { params: URLSearchParams }) {
  const { startChat } = useApp()
  const client = useQueryClient()
  const sample = params.has('mau')
  const [source, setSource] = useState<Source | null>(() =>
    JSON.parse(sessionStorage.getItem('create.source') || 'null'),
  )
  const jobs = useJobs(source ? 'sample:' + source.ref : '')
  const job = jobs.data?.[0]
  const rhythm = job?.result as Rhythm | undefined
  const recent = useQuery({
    queryKey: ['create', 'recent'],
    queryFn: () => api<Row[]>('create/sessions'),
  })
  const library = useQuery({
    queryKey: ['create', 'shelf'],
    queryFn: () => api<{ templates: Template[] }>('shelf'),
    retry: false,
  })
  const [idea, set] = useState<{
    topic: string
    subject: string
    aspect: string
    duration: number
    voice?: string
    template: string
  }>(() => ({
    topic: '',
    subject: '',
    aspect: '9:16',
    duration: 45,
    voice: undefined as string | undefined,
    template: 'bespoke',
    ...JSON.parse(sessionStorage.getItem('create.idea') || '{}'),
    ...(params.has('mau-video') ? { template: params.get('mau-video') } : {}),
  }))
  const voices = useVoices()
  const voice = idea.voice ?? voices.find((v) => v.voice_id === savedVoice())?.voice_id ?? voices[0]?.voice_id ?? ''
  const [issue, error] = useState('')
  const [busy, wait] = useState(false)
  const topic = sample ? idea.subject : idea.topic
  function update(fields: Record<string, string | number>) {
    const next = { ...idea, ...fields }
    set(next)
    sessionStorage.setItem('create.idea', JSON.stringify(next))
  }
  async function pick(s: Source | null) {
    setSource(s)
    sessionStorage.setItem('create.source', JSON.stringify(s))
    error('')
    if (!s) return
    try {
      await api<Job>('create/dissect', { ref: s.ref })
      await client.invalidateQueries({ queryKey: ['work', 'jobs', 'sample:' + s.ref] })
    } catch (e) {
      error((e as Error).message)
    }
  }
  async function begin(ai: boolean) {
    if (ai && !topic.trim()) {
      error('Video mới nói về gì?')
      document.querySelector('textarea')?.focus()
      return
    }
    wait(true)
    error('')
    try {
      const data = await api<Session>('create/sessions', {
        title: topic.trim().split('\n')[0].slice(0, 100) || 'Video mới',
        topic,
        aspect: rhythm && sample ? rhythm.aspect : idea.aspect,
        voice,
        duration: idea.duration,
        template: idea.template,
        sample: sample ? job?.id : null,
      })
      const { slug, title, aspect, template, brief } = data
      if (ai) {
        await startChat({
          slug,
          title,
          text: [
            'Viết kịch bản cho video sau',
            topic,
            aspect,
            brief.target_duration_sec ? brief.target_duration_sec + ' giây' : 'Theo độ dài nội dung',
            template,
            voice || 'Chưa cần giọng',
            sample
              ? 'Giữ đúng nhịp và thời lượng từng cảnh. Chỉ dùng mẫu làm tham khảo nhịp, không dùng hình hay âm thanh mẫu.'
              : '',
            'Đọc rồi cập nhật projects/' +
              slug +
              '/preprod.json. Giữ nguyên các trường khác. Điền scenes theo cấu trúc có sẵn, mỗi cảnh có id duy nhất, title, narration, visual_note, expected_duration_sec và review_status pending. Chỉ viết kịch bản. Không gọi dịch vụ tính phí.',
          ].join('\n'),
        })
        sessionStorage.setItem(
          'create.chat',
          JSON.stringify({
            slug,
            base: data.base,
            id: new URLSearchParams(location.hash.split('?')[1]).get('id'),
          }),
        )
      } else go('dung-moi', { 'du-an': slug })
      sessionStorage.removeItem('create.idea')
    } catch (e) {
      error((e as Error).message)
    } finally {
      wait(false)
    }
  }
  const template = idea.template
  const beats = rhythm?.beats ?? []
  const first = beats.slice(0, Math.floor(beats.length / 2))
  const speed = first.reduce((a, b) => a + b.seconds, 0) / first.length
  const average = rhythm ? rhythm.duration / beats.length : 0
  return (
    <div className="work-scroll">
      <div className="start">
        <section className="start-form">
          <Segments
            className="inline"
            label="Cách bắt đầu"
            items={[
              ['y-tuong', 'Từ ý tưởng'],
              ['mau', 'Theo nhịp video mẫu'],
            ]}
            value={sample ? 'mau' : 'y-tuong'}
            onChange={(v) => replaceRoute('dung-moi', new URLSearchParams(v === 'mau' ? 'mau=1' : ''))}
          />
          {sample ? (
            <>
              <h1>Lấy nhịp từ video nào?</h1>
              <p>
                Studio đo chỗ cắt, độ dài từng cảnh và màu của video mẫu, rồi dựng khung kịch bản cùng nhịp. Nội
                dung và hình ảnh là của bạn.
              </p>
              {job && job.state !== 'done' && job.state !== 'cancelled' ? (
                <TaskCard job={job} />
              ) : (
                <SourcePicker value={source} onChange={pick} storageKey="create.sample" />
              )}
              {rhythm && (
                <>
                  <dl className="beat-facts">
                    <div>
                      <dt>Độ dài</dt>
                      <dd>{secs(rhythm.duration)}</dd>
                    </div>
                    <div>
                      <dt>Số cảnh</dt>
                      <dd>{beats.length}</dd>
                    </div>
                    <div>
                      <dt>Trung bình mỗi cảnh</dt>
                      <dd>{average.toFixed(1).replace('.', ',')} giây</dd>
                    </div>
                    {first.length > 0 && (
                      <div>
                        <dt>Nhịp</dt>
                        <dd>
                          {speed < average
                            ? 'Nhanh ở đầu, chậm dần'
                            : speed > average
                              ? 'Chậm ở đầu, nhanh dần'
                              : 'Đều'}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <div className="beats" aria-label="Các cảnh theo độ dài">
                    {beats.map((b, i) => (
                      <span className="still" key={i} style={{ flexGrow: b.seconds * 10 }}>
                        <img src={b.image} alt="" />
                        <span>{String(b.seconds).replace('.', ',')}s</span>
                      </span>
                    ))}
                  </div>
                  <label>
                    <span className="label">Video của bạn nói về gì?</span>
                    <textarea
                      className="field area"
                      rows={3}
                      placeholder="Ví dụ: 3 lỗi hay gặp khi bấm máy tính Casio"
                      value={topic}
                      onChange={(e) => update({ subject: e.target.value })}
                    />
                  </label>
                  <div className="start-actions">
                    <button className="btn-primary" disabled={busy} onClick={() => begin(true)}>
                      <Sparkles />
                      Viết kịch bản theo nhịp này
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <h1>Video mới nói về gì?</h1>
              <label>
                <span className="sr-only">Nội dung</span>
                <textarea
                  className="field area"
                  rows={6}
                  placeholder="Ví dụ: Vì sao chai nước bỏ ngăn đá lại phình ra? Cho học sinh lớp 8, giọng gần gũi. Có thể dán bài viết, kịch bản hoặc link."
                  value={topic}
                  onChange={(e) => update({ topic: e.target.value })}
                />
              </label>
              <div className="start-fields">
                <div>
                  <span className="label">Khung hình</span>
                  <Segments
                    className="fill"
                    label="Khung hình"
                    items={[
                      ['9:16', 'Dọc 9:16'],
                      ['16:9', 'Ngang 16:9'],
                      ['1:1', 'Vuông 1:1'],
                    ]}
                    value={idea.aspect}
                    onChange={(aspect) => update({ aspect })}
                  />
                </div>
                <Duration value={idea.duration} onChange={(duration) => update({ duration })} />
                <label>
                  <span className="label">Phong cách hình</span>
                  <FieldSelect
                    className="wide"
                    value={template}
                    onChange={(e) =>
                      e.target.value === 'shelf'
                        ? go('kho-mau', { loai: 'mau-video' })
                        : update({ template: e.target.value })
                    }
                  >
                    <option value="bespoke">Thiết kế riêng cho video này</option>
                    {template !== 'bespoke' && (
                      <option value={template}>
                        {library.data?.templates?.find((t) => t.id === template)?.name ?? template}
                      </option>
                    )}
                    <option value="shelf">Chọn từ kho mẫu…</option>
                  </FieldSelect>
                </label>
                <VoiceField voice={voice} onChange={(voice) => update({ voice })} />
              </div>
              <div className="start-actions">
                <button className="btn-primary" disabled={busy} onClick={() => begin(true)}>
                  <Sparkles />
                  Nhờ AI viết kịch bản
                </button>
                <button className="btn quiet" disabled={busy} onClick={() => begin(false)}>
                  Tự viết
                </button>
                <span className="meta">Bước này chỉ viết kịch bản, chưa dựng hình và không tốn phí dịch vụ.</span>
              </div>
            </>
          )}
          {issue && (
            <p role="alert" className="work-note">
              {issue}
            </p>
          )}
        </section>
        <Recent
          title="Đang làm"
          rows={(Array.isArray(recent.data) ? recent.data : []).map((r) => ({
            ...r,
            to: 'dung-moi?du-an=' + r.slug + '&buoc=' + r.step,
          }))}
          loading={recent.isLoading}
          retry={recent.error ? () => recent.refetch() : undefined}
          empty="Kịch bản bạn viết sẽ nằm ở đây để làm tiếp."
        />
      </div>
    </div>
  )
}
