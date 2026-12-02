import type { FC } from 'react'
import { StatusBadge, type StatTone } from '@/components/common'
import type { Theme } from '@/theme'
import { formatDateTime } from '../../helpers'
import type {
  IPreEnrollSyncCell,
  ResidentPreEnrollSyncState
} from '../../types'
import { RESIDENT_ENROLLS_TEXTS as T } from '../constants/texts'

const cellConfig: Record<
  ResidentPreEnrollSyncState,
  { label: string; tone: StatTone }
> = {
  pending: { label: T.sync.pending, tone: 'default' },
  sent: { label: T.sync.sent, tone: 'success' },
  failed: { label: T.sync.failed, tone: 'warning' },
  exhausted: { label: T.sync.exhausted, tone: 'error' }
}

/**
 * @param cell célula da grade; `at` só existe depois da primeira tentativa
 */
const SyncCell: FC<{ cell?: IPreEnrollSyncCell; theme: Theme }> = ({
  cell,
  theme
}) => {
  if (!cell) return '-'

  const config = cellConfig[cell.status] ?? cellConfig.pending

  return (
    <div className="flex flex-col gap-1">
      <StatusBadge tone={config.tone} dot>
        {config.label}
      </StatusBadge>
      {cell.at && (
        <span className="text-[11px]" style={{ color: theme.text.opacity }}>
          {formatDateTime(cell.at)}
        </span>
      )}
      {cell.errorMessage && (
        <span className="text-[11px]" style={{ color: theme.text.error }}>
          {cell.errorMessage}
        </span>
      )}
    </div>
  )
}

export { SyncCell }
