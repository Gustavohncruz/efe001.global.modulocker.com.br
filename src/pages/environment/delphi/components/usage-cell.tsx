import type { FC } from 'react'
import { ProgressBar } from '@/components/common'
import { useTheme } from '@/theme'
import { usageStatus } from '../helpers'

interface UsageCellProps {
  text: string
  pct: number | null
  note?: string
  noteError?: boolean
}

const UsageCell: FC<UsageCellProps> = ({ text, pct, note, noteError }) => {
  const { theme } = useTheme()

  return (
    <div className="flex min-w-27.5 flex-col gap-1">
      <span className="font-mono text-sm">{text}</span>
      {pct != null && (
        <ProgressBar
          value={pct}
          status={usageStatus(pct)}
          height={6}
          variant="flat"
        />
      )}
      {note && (
        <span
          className="text-xs font-medium"
          style={{ color: noteError ? theme.text.error : theme.text.warning }}
        >
          {note}
        </span>
      )}
    </div>
  )
}

export { UsageCell }
