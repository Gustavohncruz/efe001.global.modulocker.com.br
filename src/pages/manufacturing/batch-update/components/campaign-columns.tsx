import dayjs from 'dayjs'
import { IconClock } from '@tabler/icons-react'
import {
  ProgressBar,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import type { Theme } from '@/theme'
import { artifactKindLabel, CampaignState, type ICampaign } from '../../types'
import { CampaignStateBadge } from './state-badge'
import { campaignProgress } from './campaign-progress'

const renderSchedule = (campaign: ICampaign) => {
  const at = campaign.initAt ? dayjs(campaign.initAt) : null

  if (!at) return <span>—</span>

  const isScheduled =
    campaign.campaignState === CampaignState.notStarted && at.isAfter(dayjs())

  if (isScheduled) {
    return (
      <StatusBadge tone="warning" icon={<IconClock size={12} />}>
        {at.format('DD/MM/YYYY HH:mm')}
      </StatusBadge>
    )
  }

  return (
    <span className="whitespace-nowrap">{at.format('DD/MM/YYYY HH:mm')}</span>
  )
}

export const campaignColumns = (theme: Theme): DataTableColumn<ICampaign>[] => [
  {
    id: 'publicCode',
    header: 'Código',
    width: 120,
    cell: (campaign) => (
      <span className="font-semibold">{campaign.publicCode || '—'}</span>
    )
  },
  {
    id: 'description',
    header: 'Descrição',
    cell: (campaign) => (
      <span className="block max-w-xs truncate" title={campaign.description}>
        {campaign.description.toUpperCase() || '—'}
      </span>
    )
  },
  {
    id: 'artifact',
    header: 'Artefato',
    cell: (campaign) => (
      <span className="whitespace-nowrap">
        {artifactKindLabel(campaign.artifactKind)} · {campaign.artifactVersion}
      </span>
    )
  },
  {
    id: 'deviceType',
    header: 'Tipo',
    width: 120,
    cell: (campaign) => campaign.deviceType || '—'
  },
  {
    id: 'progress',
    header: 'Progresso',
    width: 180,
    cell: (campaign) => {
      const { percent, failedPercent, status, running, label } =
        campaignProgress(campaign)
      return (
        <div className="flex items-center gap-2">
          <ProgressBar
            value={percent}
            failedValue={failedPercent}
            status={status}
            animated={running}
            className="min-w-17.5 flex-1"
          />
          <span
            className="whitespace-nowrap text-xs font-semibold"
            style={{ color: theme.text.opacity }}
          >
            {label}
          </span>
        </div>
      )
    }
  },
  {
    id: 'initAt',
    header: 'Agendamento',
    width: 190,
    cell: (campaign) => renderSchedule(campaign)
  },
  {
    id: 'campaignState',
    header: 'Estado',
    width: 190,
    cell: (campaign) => <CampaignStateBadge state={campaign.campaignState} />
  }
]
