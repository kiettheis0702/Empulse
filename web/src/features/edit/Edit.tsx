import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { go, useRoute, replaceRoute } from '../../shell/route'
import { Recent, Segments, SourcePicker, WorkBar, getSource, type Source } from '../../shared/work'

export default function Edit() {
  const { params } = useRoute()
  const type = params.get('loai') || 'chinh'
  const ref = params.get('tep')
  const [value, setValue] = useState<Source | null>(null)
  const source = useQuery({
    queryKey: ['source', ref],
    queryFn: () => getSource(ref!),
    enabled: !!ref,
  })
  if (params.get('ban') || params.get('shorts'))
    return (
      <main className="work">
        <WorkBar
          back="Về Biên tập"
          onBack={() => go('bien-tap')}
          title={params.get('ban') ? 'Bàn dựng' : 'Cắt Shorts'}
        />
      </main>
    )
  function update(key: string, v: string) {
    const next = new URLSearchParams(params)
    if (v) next.set(key, v)
    else next.delete(key)
    replaceRoute('bien-tap', next)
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
            <h1>
              {type === 'ghep'
                ? 'Ghép những clip nào?'
                : type === 'shorts'
                  ? 'Cắt Shorts từ video nào?'
                  : 'Chỉnh video nào?'}
            </h1>
            {source.error && <p role="alert">{source.error.message}</p>}
            <SourcePicker
              storageKey="fetch:bien-tap"
              value={ref ? (source.data ?? null) : value}
              onChange={(v) => {
                if (ref) update('tep', '')
                setValue(v)
              }}
            />
          </section>
          <Recent title="Gần đây" rows={[]} empty="Video bạn chỉnh sẽ nằm ở đây để làm tiếp." />
        </div>
      </div>
    </main>
  )
}
