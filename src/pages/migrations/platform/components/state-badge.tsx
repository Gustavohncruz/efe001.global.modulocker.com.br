import type { FC } from 'react'
import { StatusBadge, type StatTone } from '@/components/common'
import {
  PlatformMigrationItemState,
  PlatformMigrationState,
  platformMigrationItemStateLabel,
  platformMigrationStateLabel
} from '../../types'

const TONE_BY_STATE: Record<PlatformMigrationState, StatTone> = {
  [PlatformMigrationState.notStarted]: 'default',
  [PlatformMigrationState.inProgress]: 'primary',
  [PlatformMigrationState.success]: 'success',
  [PlatformMigrationState.errorOnAtLeastOne]: 'error'
}

const TONE_BY_ITEM_STATE: Record<PlatformMigrationItemState, StatTone> = {
  [PlatformMigrationItemState.pending]: 'default',
  [PlatformMigrationItemState.notified]: 'warning',
  [PlatformMigrationItemState.inProgress]: 'primary',
  [PlatformMigrationItemState.success]: 'success',
  [PlatformMigrationItemState.failed]: 'error'
}

interface StateBadgeProps {
  state?: string | null
}

/** Estado agregado da campanha de migração. */
const MigrationStateBadge: FC<StateBadgeProps> = ({ state }) => (
  <StatusBadge
    dot
    tone={
      state ? (TONE_BY_STATE[state as PlatformMigrationState] ?? 'default') : 'default'
    }
  >
    {platformMigrationStateLabel(state)}
  </StatusBadge>
)

/** Estado de um dispositivo dentro da campanha. */
const MigrationItemStateBadge: FC<StateBadgeProps> = ({ state }) => (
  <StatusBadge
    dot
    tone={
      state
        ? (TONE_BY_ITEM_STATE[state as PlatformMigrationItemState] ?? 'default')
        : 'default'
    }
  >
    {platformMigrationItemStateLabel(state)}
  </StatusBadge>
)

export { MigrationStateBadge, MigrationItemStateBadge }
