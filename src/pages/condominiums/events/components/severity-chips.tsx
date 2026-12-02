import { type FC } from 'react'
import { useTheme } from '@/theme'
import {
  SEVERITY,
  SEVERITY_CHIPS,
  type SeverityFilter
} from '../meta/events-meta'
import type { SeverityCounts } from '../hooks/use-infinite-events'

interface ChipProps {
  label: string
  count: number
  active: boolean
  accent?: string
  bg?: string
  fg?: string
  border: string
  onClick: () => void
}

const Chip: FC<ChipProps> = ({
  label,
  count,
  active,
  accent,
  bg,
  fg,
  border,
  onClick
}) => {
  const { theme } = useTheme()
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
      style={{
        borderColor: active ? border : theme.border.secondary,
        backgroundColor: active ? (bg ?? theme.background.primary) : 'transparent',
        color: active ? (fg ?? theme.text.primary) : theme.text.opacity
      }}
    >
      {accent && (
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: accent }}
        />
      )}
      {label}
      <span className="font-mono opacity-70">
        {count.toLocaleString('pt-BR')}
      </span>
    </button>
  )
}

interface Props {
  counts: SeverityCounts
  value: SeverityFilter
  onChange: (value: SeverityFilter) => void
}

/** Chips de severidade (Todos / Falha / Atenção / Informativo / Normal). */
export const SeverityChips: FC<Props> = ({ counts, value, onChange }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-wrap gap-2">
      <Chip
        label="Todos"
        count={counts.all}
        active={value === 'all'}
        border={theme.text.opacity ?? theme.border.secondary}
        onClick={() => onChange('all')}
      />
      {SEVERITY_CHIPS.map(({ key, label }) => {
        const s = SEVERITY[key]
        return (
          <Chip
            key={key}
            label={label}
            count={counts[key]}
            active={value === key}
            accent={s.accent}
            bg={s.bg}
            fg={s.fg}
            border={s.accent}
            onClick={() => onChange(key)}
          />
        )
      })}
    </div>
  )
}
