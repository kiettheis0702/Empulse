import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ProfileList } from '../Profiles'
import { HistoryTable } from '../History'
import { FloatingGenerateBox } from '../Composer'
import { api, rankVoices, type Voice } from '../api'
import { useApp } from '../app'

/** Tạo giọng: voice grid + composer on the left, history on the right (Voicebox main editor). */
export default function Generate() {
  const { jobs } = useApp()
  const [history, showHistory] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const [chosen, select] = useState(
    () => sessionStorage.getItem('viv.voice') ?? localStorage.getItem('viv.voice'),
  )
  const [text, write] = useState(() => sessionStorage.getItem('viv.draft') ?? '')
  const library = useQuery({
    queryKey: ['voices'],
    queryFn: () => api<{ voices: Voice[] }>('library/voices?include_retired=true'),
  })
  const voices = useMemo(() => rankVoices(library.data?.voices ?? []), [library.data])
  const selected =
    voices.find((v) => v.voice_id === chosen) ?? voices.find((v) => v.status !== 'retired')
  function edit(value: string) {
    setGuiding(false)
    write(value)
    sessionStorage.setItem('viv.draft', value)
  }
  function reuse(value: string) {
    edit(value)
    showHistory(false)
    requestAnimationFrame(() => document.getElementById('script')?.focus())
  }
  return (
    <>
      <div className="tabs">
        <button aria-pressed={!history} onClick={() => showHistory(false)}>
          Giọng đọc
        </button>
        <button aria-pressed={history} onClick={() => showHistory(true)}>
          Lịch sử
        </button>
      </div>
      <main
        className="grid grid-cols-1 lg:grid-cols-2 lg:gap-6 h-full min-h-0 min-w-0 flex-1 relative"
        data-history={history}
      >
        <section className="editor flex flex-col min-h-0 min-w-0 relative">
          <ProfileList
            voices={voices}
            selected={selected}
            onSearch={() => setGuiding(false)}
            choose={(v) => {
              setGuiding(false)
              select(v.voice_id)
              sessionStorage.setItem('viv.voice', v.voice_id)
              localStorage.setItem('viv.voice', v.voice_id)
            }}
            loading={library.isPending}
            error={library.error}
            retry={library.refetch}
          />
          <FloatingGenerateBox
            key={selected?.voice_id}
            voice={selected}
            jobs={jobs}
            text={text}
            edit={edit}
            guiding={guiding}
            guide={() => setGuiding(true)}
          />
        </section>
        <section className="history flex flex-col min-h-0 min-w-0">
          <HistoryTable voices={voices} jobs={jobs} reuse={reuse} />
        </section>
      </main>
    </>
  )
}
