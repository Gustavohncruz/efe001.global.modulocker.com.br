import type { FC } from 'react'
import { StatusBadge } from '@/components/common'
import type { StatTone } from '@/components/common'
import { ManufacturedFlashState, flashStateLabel } from '../../types'

const TONE_BY_STATE: Record<ManufacturedFlashState, StatTone> = {
  [ManufacturedFlashState.PENDING]: 'warning',
  [ManufacturedFlashState.PROGRAMMED]: 'primary',
  [ManufacturedFlashState.PROVISIONED]: 'success',
  [ManufacturedFlashState.FAILED]: 'error'
}

interface FlashStateBadgeProps {
  state?: string | null
}

const FlashStateBadge: FC<FlashStateBadgeProps> = ({ state }) => (
  <StatusBadge
    dot
    tone={
      state ? (TONE_BY_STATE[state as ManufacturedFlashState] ?? 'default') : 'default'
    }
  >
    {flashStateLabel(state)}
  </StatusBadge>
)

export { FlashStateBadge }
