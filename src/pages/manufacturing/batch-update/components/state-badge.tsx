import type { FC } from 'react'
import { StatusBadge } from '@/components/common'
import type { StatTone } from '@/components/common'
import { CampaignState, campaignStateLabel } from '../../types'

const TONE_BY_STATE: Record<CampaignState, StatTone> = {
  [CampaignState.notStarted]: 'default',
  [CampaignState.inProgress]: 'primary',
  [CampaignState.success]: 'success',
  [CampaignState.errorOnAtLeastOne]: 'error'
}

interface CampaignStateBadgeProps {
  state?: string | null
}

const CampaignStateBadge: FC<CampaignStateBadgeProps> = ({ state }) => (
  <StatusBadge
    dot
    tone={state ? (TONE_BY_STATE[state as CampaignState] ?? 'default') : 'default'}
  >
    {campaignStateLabel(state)}
  </StatusBadge>
)

export { CampaignStateBadge }
