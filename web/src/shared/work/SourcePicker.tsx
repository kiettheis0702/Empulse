import { useEffect, useRef, useState } from 'react'
import { Clapperboard, Upload, FileX2 } from 'lucide-react'
import { api } from '../api'
import { active, facts, getSource, useJobs, type Source, type Job } from './api'
import { Chooser } from './Chooser'
import { Still } from './Controls'
import { Progress, TaskCard } from './TaskCard'

interface Props {
  value: Source | null
  onChange: (source: Source | null) => void
  many?: boolean
  accept?: string
  storageKey?: string
}

export function SourcePicker({
  value,
  onChange,
  many = false,
  accept = 'video/*',
  storageKey = 'fetch:' + location.hash,
}: Props) {
  const input = useRef<HTMLInputElement>(null)
  const upload = useRef<XMLHttpRequest>()
  const [progress, setProgress] = useState<number | null>(null)
  const [over, setOver] = useState(false)
  const [chooser, show] = useState(false)
  const [url, setUrl] = useState('')
  const [issue, error] = useState('')
  const [busy, setBusy] = useState(false)
  const [owner, setOwner] = useState(() => localStorage.getItem(storageKey) || '')
  const jobs = useJobs(owner)
  const job = jobs.data?.[0]
  const callback = useRef(onChange)
  callback.current = onChange
  function track(id: string) {
    if (id) localStorage.setItem(storageKey, id)
    else localStorage.removeItem(storageKey)
    setOwner(id)
  }
  useEffect(() => {
    if (!job) return
    if (job.state === 'cancelled') track('')
    if (job.state !== 'done') return
    let current = true
    getSource(String(job.result?.ref))
      .then((source) => {
        if (current) {
          track('')
          callback.current(source)
        }
      })
      .catch((e) => {
        if (current) {
          error(e.message)
          track('')
        }
      })
    return () => {
      current = false
    }
  }, [job])
  async function choose(ref?: string) {
    if (busy) return
    error('')
    show(false)
    setBusy(true)
    try {
      const data = ref ? await getSource(ref) : await api<Job | Source>('work/sources/link', { url })
      if ('owner' in data) track(data.owner)
      else {
        track('')
        onChange(data)
      }
      setUrl('')
    } catch (e) {
      error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  async function send(files: FileList | null) {
    if (!files?.length || busy) return
    const batch = Array.from(files)
    setBusy(true)
    error('')
    track('')
    try {
      for (const file of many ? batch : batch.slice(0, 1)) {
        setProgress(0)
        const source = await new Promise<Source | null>((resolve, reject) => {
          const req = (upload.current = new XMLHttpRequest())
          req.open('POST', '/v1/work/sources?name=' + encodeURIComponent(file.name))
          req.responseType = 'json'
          req.upload.onprogress = (e) => setProgress(e.lengthComputable ? (100 * e.loaded) / e.total : null)
          req.onabort = () => resolve(null)
          req.onerror = () => reject(new Error('Không kết nối được máy chủ ViVoice.'))
          req.onload = () =>
            req.status === 200
              ? resolve(req.response)
              : reject(new Error(req.response?.detail || 'Không đọc được tệp này.'))
          req.send(file)
        })
        if (!source) break
        onChange(source)
      }
    } catch (e) {
      error((e as Error).message)
    } finally {
      upload.current = undefined
      setBusy(false)
      setProgress(null)
    }
  }
  function openFile() {
    show(false)
    input.current?.click()
  }
  if (busy && upload.current)
    return (
      <Progress
        title="Đang tải video"
        note={progress == null ? '' : Math.floor(progress) + '%'}
        progress={progress}
        onStop={() => upload.current?.abort()}
      />
    )
  if (job && active(job)) return <TaskCard job={job} />
  if (value && !value.missing)
    return (
      <div className="source">
        <Still src={value.poster} />
        <div className="min-w-0">
          <strong title={value.name}>{value.name}</strong>
          <span className="meta">{facts(value)}</span>
        </div>
        <button type="button" className="btn quiet" onClick={() => onChange(null)}>
          Đổi
        </button>
      </div>
    )
  return (
    <>
      {job && <TaskCard job={job} />}
      {(issue || jobs.error) && (
        <p className="work-note" role="alert">
          {issue || jobs.error?.message}
        </p>
      )}
      <input
        type="file"
        hidden
        ref={input}
        accept={accept}
        multiple={many}
        onChange={(e) => {
          void send(e.target.files)
          e.target.value = ''
        }}
      />
      {value?.missing ? (
        <div className="work-note" role="alert">
          <FileX2 />
          Không còn tệp gốc {value.name}. Các chỉnh sửa vẫn được giữ.
          <button type="button" className="btn quiet" onClick={() => show(true)}>
            Chọn lại tệp
          </button>
        </div>
      ) : (
        <>
          <div
            className="drop"
            data-over={over}
            onDragOver={(e) => {
              e.preventDefault()
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setOver(false)
              void send(e.dataTransfer.files)
            }}
          >
            <Upload />
            <p>Thả {many ? 'các clip' : 'video'} vào đây</p>
            <div>
              <button type="button" className="btn quiet" disabled={busy} onClick={openFile}>
                Chọn tệp
              </button>
              <button type="button" className="btn quiet" disabled={busy} onClick={() => show(true)}>
                <Clapperboard />
                Chọn trong kho
              </button>
            </div>
          </div>
          {!many && (
            <div className="paste">
              <input
                className="field"
                aria-label="Link video"
                placeholder="Hoặc dán link TikTok, YouTube…"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    void choose()
                  }
                }}
              />
              <button type="button" className="btn quiet" disabled={busy} onClick={() => void choose()}>
                Tải về
              </button>
            </div>
          )}
        </>
      )}
      {chooser && (
        <Chooser onClose={() => show(false)} onPick={(ref) => void choose(ref)} onFile={openFile} />
      )}
    </>
  )
}
