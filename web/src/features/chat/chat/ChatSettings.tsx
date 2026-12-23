import { useId, type KeyboardEvent, type ReactNode } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { Check, ChevronDown, Hand, MessageSquareText, WandSparkles } from 'lucide-react'
import { modes, type Settings } from '../api/chat'
import { AgentMark } from './AgentMark'

const permissions = {
  auto: [WandSparkles, 'Sửa tệp dự án và dựng video luôn. Vẫn hỏi khi tốn phí hoặc cần chạy lệnh riêng.'],
  ask: [Hand, 'Hỏi bạn trước khi sửa, dựng video hoặc chạy lệnh.'],
  plan: [MessageSquareText, 'Chỉ đọc và trao đổi, không sửa gì.'],
} as const

const checked = 'button[aria-checked="true"]:enabled'
function navigate(event: KeyboardEvent<HTMLDivElement>) {
  const item = event.target
  if (!(item instanceof HTMLButtonElement)) return
  const column = item.parentElement!
  const items = Array.from(column.querySelectorAll<HTMLButtonElement>('button:enabled'))
  const index = items.indexOf(item)
  const { key } = event
  let next: HTMLButtonElement | null | undefined
  if (key === 'ArrowRight' || key === 'ArrowLeft') {
    const other = key === 'ArrowRight' ? column.nextElementSibling : column.previousElementSibling
    next = other?.querySelector<HTMLButtonElement>(checked)
  } else if (key === 'Home') next = items[0]
  else if (key === 'End') next = items.at(-1)
  else if (key === 'ArrowUp') next = items.at(index - 1)
  else if (key === 'ArrowDown') next = items[(index + 1) % items.length]
  else return
  event.preventDefault()
  next?.focus()
}

interface PickerProps {
  name: string
  label: string
  title: string
  icon: ReactNode
  disabled: boolean
  agents?: boolean
  children: ReactNode
}

function Picker({ name, label, title, icon, disabled, agents, children }: PickerProps) {
  return (
    <span className="chat-pop">
      <Popover.Root>
        <Popover.Trigger
          className="chat-pick"
          aria-label={name}
          title={title}
          aria-haspopup="menu"
          disabled={disabled}
        >
          {icon}
          <span>{title}</span>
          <ChevronDown aria-hidden />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className={'menu chat-menu' + (agents ? ' agent-menu' : '')}
            side="top"
            align="end"
            sideOffset={6}
            collisionPadding={12}
            role="menu"
            aria-label={label}
            onOpenAutoFocus={(event) => {
              event.preventDefault()
              ;(event.target as HTMLElement).querySelector<HTMLButtonElement>(checked)?.focus()
            }}
            onKeyDown={navigate}
          >
            {children}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </span>
  )
}

interface ChoiceProps {
  label: string
  note?: string
  icon?: ReactNode
  selected: boolean
  disabled: boolean
  choose: () => void
  assistant?: boolean
}

function Choice({ label, note, icon, selected, disabled, choose, assistant }: ChoiceProps) {
  const description = useId()
  const item = (
    <button
      role="menuitemradio"
      aria-checked={selected}
      tabIndex={-1}
      aria-label={label}
      aria-describedby={note ? description : undefined}
      disabled={!assistant && disabled}
      aria-disabled={assistant && disabled ? true : undefined}
      onClick={disabled ? undefined : choose}
    >
      {icon}
      <span>
        {label}
        {note && <small id={description}>{note}</small>}
      </span>
      {!assistant && selected && <Check aria-hidden className="check" />}
    </button>
  )
  return assistant ? item : <Popover.Close asChild>{item}</Popover.Close>
}

type Assistant = { id: string; label: string; status: string }
interface Props {
  options: Assistant[]
  selected: Assistant
  settings: Settings
  models: string[]
  disabled: boolean
  choose: (id: string) => void
  change: (patch: Partial<Settings>) => void
}

export function ChatSettings({ options, selected, settings, models, disabled, choose, change }: Props) {
  const claude = selected.id === 'claude'
  const modelLabel = (value: string) => (claude ? value.charAt(0).toUpperCase() + value.slice(1) : value)
  const model = modelLabel(settings.model ?? '')
  const automatic = selected.id === 'antigravity'
  const mode = automatic ? 'auto' : (settings.mode ?? 'auto')
  const [ModeIcon] = permissions[mode]
  return (
    <div className="chat-settings">
      <Picker
        agents
        label="Trợ lý và mô hình"
        disabled={disabled}
        name={'Trợ lý: ' + selected.label + ', mô hình ' + (model || 'mặc định')}
        title={model ? (claude ? 'Claude ' + model : model) : selected.label}
        icon={<AgentMark id={selected.id} />}
      >
        <div role="group" aria-label="Trợ lý">
          {options.map((o) => (
            <Choice
              assistant
              key={o.id}
              label={o.label}
              note={o.status}
              selected={o.id === selected.id}
              disabled={disabled}
              icon={<AgentMark id={o.id} />}
              choose={() => {
                if (o.id !== selected.id) choose(o.id)
              }}
            />
          ))}
        </div>
        <div role="group" aria-label="Mô hình" key={selected.id}>
          {['', ...models].map((m) => (
            <Choice
              key={m}
              label={m ? modelLabel(m) : 'Mặc định'}
              note={m ? undefined : selected.label + ' tự chọn mô hình'}
              selected={m === (settings.model ?? '')}
              disabled={disabled || !!selected.status || !models.length}
              choose={() => {
                if (m !== (settings.model ?? '')) change({ model: m || null })
              }}
            />
          ))}
        </div>
      </Picker>
      <Picker
        label="Quyền"
        name={'Quyền: ' + modes[mode]}
        title={modes[mode]}
        icon={<ModeIcon aria-hidden />}
        disabled={disabled || automatic}
      >
        {(Object.keys(permissions) as Settings['mode'][]).map((id) => {
          const [Icon, note] = permissions[id]
          return (
            <Choice
              key={id}
              icon={<Icon aria-hidden />}
              label={modes[id]}
              note={note}
              selected={mode === id}
              disabled={disabled || automatic}
              choose={() => {
                if (id !== mode) change({ mode: id })
              }}
            />
          )
        })}
      </Picker>
    </div>
  )
}
