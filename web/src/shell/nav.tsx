import { lazy, type ComponentType } from 'react'
import {
  AudioWaveform,
  Clapperboard,
  Columns2,
  Cpu,
  Film,
  Library,
  MessageSquare,
  Mic,
  Settings,
  SpellCheck,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import Generate from '../features/voice/Generate'

/**
 * Pages of the studio, in sidebar order. A workstream owns one page file under ./pages and flips its
 * own `enabled` here when the page works end to end. Disabled pages are not shown (plan: only show
 * what already works); `fallback` keeps an existing tool reachable meanwhile. `hidden` pages are
 * opened from other screens or by link, never from the sidebar.
 */
export interface PageDef {
  id: string
  label: string
  icon: LucideIcon
  enabled: boolean
  hidden?: boolean
  fallback?: string
  page: ComponentType
}
export const PAGES: PageDef[] = [
  { id: 'tao-giong', label: 'Tạo giọng', icon: Mic, enabled: true, page: Generate },
  { id: 'tro-chuyen', label: 'Trò chuyện', icon: MessageSquare, enabled: true, page: lazy(() => import('../features/chat/Chat')) },
  { id: 'du-an', label: 'Dự án', icon: Clapperboard, enabled: true, page: lazy(() => import('../features/voice/Projects')) },
  { id: 'long-tieng', label: 'Lồng tiếng', icon: Film, enabled: true, page: lazy(() => import('../features/voice/Dub')) },
  {
    id: 'kho-giong',
    label: 'Kho giọng',
    icon: Library,
    enabled: true,
    page: lazy(() => import('../features/voice/VoiceBank')),
  },
  { id: 'phat-am', label: 'Phát âm', icon: SpellCheck, enabled: true, page: lazy(() => import('../features/voice/Lexicon')) },
  { id: 'hieu-ung', label: 'Hiệu ứng', icon: AudioWaveform, enabled: true, page: lazy(() => import('../features/voice/Effects')) },
  { id: 'cong-cu', label: 'Công cụ', icon: Wrench, enabled: true, page: lazy(() => import('../features/tools/Tools')) },
  { id: 'mo-hinh', label: 'Mô hình', icon: Cpu, enabled: true, page: lazy(() => import('../features/tools/Models')) },
  { id: 'cai-dat', label: 'Cài đặt', icon: Settings, enabled: true, page: lazy(() => import('../features/settings/Settings')) },
  {
    id: 'so-ab',
    label: 'So A/B',
    icon: Columns2,
    enabled: true,
    hidden: true,
    page: lazy(() => import('../features/voice/Compare')),
  },
]
export function findPage(id: string): PageDef {
  return PAGES.find((p) => p.id === id && p.enabled) ?? PAGES[0]
}
