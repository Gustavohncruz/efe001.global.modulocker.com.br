import type { FC } from 'react'
import { StatusBadge, Tooltip } from '@/components/common'
import type { StatTone } from '@/components/common/stat-card'
import { Button } from '@/components/form'
import { humanizeError } from './humanize'

export const RETRIGGER_COLUMN_WIDTH = 210

const SLOT =
  'h-[30px] w-[176px] justify-center rounded-full text-xs font-semibold uppercase whitespace-nowrap'

interface RetriggerCellProps {
  retriggerable: boolean
  label: string
  hint?: string
  tone: StatTone
  reason: string | null
  running: boolean
  onRetrigger: () => void
}

export const RetriggerCell: FC<RetriggerCellProps> = ({
  retriggerable,
  label,
  hint,
  tone,
  reason,
  running,
  onRetrigger
}) => {
  if (!retriggerable) {
    const explanation = humanizeError(reason) ?? hint

    return (
      <Tooltip
        text={explanation ?? label}
        direction="left"
        disabled={!explanation}
      >
        <StatusBadge tone={tone} dot className={SLOT}>
          {label}
        </StatusBadge>
      </Tooltip>
    )
  }

  return (
    <div className="inline-flex" onClick={(e) => e.stopPropagation()}>
      <Button
        label={running ? 'Religando…' : 'Retrigar'}
        size="sm"
        variant="outline"
        disabled={running}
        className={`px-0 ${SLOT}`}
        onClick={onRetrigger}
      />
    </div>
  )
}
