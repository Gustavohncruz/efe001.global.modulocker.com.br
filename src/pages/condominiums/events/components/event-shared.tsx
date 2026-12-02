import { type FC, type MouseEvent } from 'react'
import { IconCopy, IconEye } from '@tabler/icons-react'
import { IconButton, Tooltip } from '@/components/common'
import type { SeverityStyle } from '../meta/events-meta'

/** Badge pílula de severidade (ponto + rótulo), com as cores da severidade. */
export const SeverityBadge: FC<{ sev: SeverityStyle }> = ({ sev }) => (
  <span
    className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium"
    style={{ backgroundColor: sev.bg, color: sev.fg }}
  >
    <span
      className="h-1.5 w-1.5 rounded-full"
      style={{ backgroundColor: sev.accent }}
    />
    {sev.label}
  </span>
)

interface EventActionsProps {
  onCopy: () => void
  onView: () => void
}

/** Botões de ação da linha/card: copiar serial e ver detalhe. */
export const EventActions: FC<EventActionsProps> = ({ onCopy, onView }) => {
  const stop = (fn: () => void) => (e: MouseEvent) => {
    e.stopPropagation()
    fn()
  }
  return (
    <div className="flex items-center gap-1">
      <Tooltip text="Copiar serial">
        <IconButton onClick={stop(onCopy)}>
          <IconCopy size={16} />
        </IconButton>
      </Tooltip>
      <Tooltip text="Ver detalhe">
        <IconButton onClick={stop(onView)}>
          <IconEye size={17} />
        </IconButton>
      </Tooltip>
    </div>
  )
}
