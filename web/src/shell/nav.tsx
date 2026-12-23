import { lazy, type ComponentType } from 'react'
import { Clapperboard, MessageSquare, Mic, Settings, Wrench, type LucideIcon } from 'lucide-react'
import Generate from '../features/voice/Generate'

export interface PageDef {
  id: string
  label: string
  page: ComponentType
  focused?(params: URLSearchParams): boolean
}
export interface Group {
  id: string
  label: string
  icon: LucideIcon
  pages: PageDef[]
}
const compare: PageDef = {
  id: 'so-ab',
  label: 'So A/B',
  page: lazy(() => import('../features/voice/Compare')),
}
export const NAV: Group[] = [
  {
    id: 'tro-chuyen',
    label: 'Trò chuyện',
    icon: MessageSquare,
    pages: [
      {
        id: 'tro-chuyen',
        label: 'Trò chuyện',
        page: lazy(() => import('../features/chat/Chat')),
      },
    ],
  },
  {
    id: 'video',
    label: 'Video',
    icon: Clapperboard,
    pages: [
      {
        id: 'video',
        label: 'Kho video',
        page: lazy(() => import('../features/video/Videos')),
        focused: (p) => !!p.get('so'),
      },
      {
        id: 'dung-moi',
        label: 'Dựng mới',
        page: lazy(() => import('../features/create/Create')),
        focused: (p) => !!p.get('du-an'),
      },
      {
        id: 'bien-tap',
        label: 'Biên tập',
        page: lazy(() => import('../features/edit/Edit')),
        focused: (p) => !!(p.get('ban') || p.get('shorts')),
      },
      {
        id: 'kho-mau',
        label: 'Kho mẫu',
        page: lazy(() => import('../features/assets/Shelf')),
      },
    ],
  },
  {
    id: 'giong-doc',
    label: 'Giọng đọc',
    icon: Mic,
    pages: [
      { id: 'tao-giong', label: 'Tạo giọng', page: Generate },
      {
        id: 'kho-giong',
        label: 'Kho giọng',
        page: lazy(() => import('../features/voice/VoiceBank')),
      },
      {
        id: 'phat-am',
        label: 'Phát âm',
        page: lazy(() => import('../features/voice/Lexicon')),
      },
      {
        id: 'hieu-ung',
        label: 'Hiệu ứng',
        page: lazy(() => import('../features/voice/Effects')),
      },
      {
        id: 'long-tieng',
        label: 'Lồng tiếng',
        page: lazy(() => import('../features/voice/Dub')),
      },
      {
        id: 'du-an',
        label: 'Dự án giọng',
        page: lazy(() => import('../features/voice/Projects')),
      },
    ],
  },
  {
    id: 'cong-cu-nhom',
    label: 'Công cụ',
    icon: Wrench,
    pages: [
      {
        id: 'cong-cu',
        label: 'Công cụ',
        page: lazy(() => import('../features/tools/Tools')),
      },
      {
        id: 'mo-hinh',
        label: 'Mô hình',
        page: lazy(() => import('../features/tools/Models')),
      },
    ],
  },
  {
    id: 'cai-dat',
    label: 'Cài đặt',
    icon: Settings,
    pages: [
      {
        id: 'cai-dat',
        label: 'Cài đặt',
        page: lazy(() => import('../features/settings/Settings')),
      },
    ],
  },
]
export function groupOf(id: string): Group {
  const target = id === compare.id ? 'tao-giong' : id
  return NAV.find((g) => g.pages.some((p) => p.id === target)) ?? NAV[0]
}
export function findPage(id: string): PageDef {
  return id === compare.id ? compare : (groupOf(id).pages.find((p) => p.id === id) ?? NAV[0].pages[0])
}
