import { api, type Job } from '../../../shared/api'

export type Controls = Record<
  string,
  [string, Record<string, [string, number, number, number, number, string]>]
>
export type Step = { type: string; params: Record<string, number> }
export type Chain = { chain_id: string; name: string; steps: Step[] }
export type Catalog = { chains: Chain[]; controls: Controls }
type Stats = { f0_mean_hz: number; f0_range_st: number; energy_db: number; syl_per_sec: number }
export type Line = {
  index: number
  text: string
  style: 'calm' | 'energetic' | 'question' | null
  reason: string
  version: string
  reference: Stats | null
  current: Stats | null
}
export type Render = {
  history_id: string
  name?: string
  comparison: { assets: string[]; lufs: number[] }
  index?: number
  needs_review_count?: number
  take?: {
    assets: { wav: string }
    qa: { audio_flags: { detail: string; start_sec: number }[]; voice_over_music_db: number | null }
  }
}

export const saveChain = (name: string, steps: Step[]) => api<Chain>('effects', { name, steps })
export const submitEffect = (history_id: string, choice: Chain | Line) =>
  api<Job>('jobs', {
    history_id,
    client_request_id: crypto.randomUUID(),
    ...('chain_id' in choice
      ? { kind: 'effects', chain_id: choice.chain_id }
      : {
          kind: 'prosody',
          index: choice.index,
          version: choice.version,
          style: choice.style,
          confirmed: true,
        }),
  })
export const readEffectJob = (id: string) =>
  api<Job & { result: Render | null }>('jobs/' + encodeURIComponent(id))
