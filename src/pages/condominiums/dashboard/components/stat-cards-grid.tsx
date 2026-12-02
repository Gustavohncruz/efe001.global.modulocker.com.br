import type { FC } from 'react'
import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconBellOff,
  IconCircleX,
  IconClockX,
  IconMailbox,
  IconPackage,
  IconPackageImport,
  IconTruckDelivery
} from '@tabler/icons-react'
import { StatCard, type StatTone } from '@/components/common'
import type { ITransactionStats } from '../types'

type SummaryKey = keyof ITransactionStats['summary']

const CARDS: {
  key: SummaryKey
  label: string
  Icon: typeof IconTruckDelivery
  tone: StatTone
}[] = [
  { key: 'created', label: 'Entregas', Icon: IconTruckDelivery, tone: 'primary' },
  {
    key: 'waitingPickup',
    label: 'Aguardando Retirada',
    Icon: IconMailbox,
    tone: 'warning'
  },
  { key: 'picked', label: 'Retirada', Icon: IconPackageImport, tone: 'success' },
  { key: 'collected', label: 'Coletada', Icon: IconPackage, tone: 'primary' },
  { key: 'canceled', label: 'Cancelada', Icon: IconCircleX, tone: 'default' },
  { key: 'expired', label: 'Expirada', Icon: IconClockX, tone: 'error' },
  { key: 'failed', label: 'Falhas', Icon: IconCircleX, tone: 'error' },
  {
    key: 'notifyFailed',
    label: 'Falha de Notificação',
    Icon: IconBellOff,
    tone: 'error'
  },
  {
    key: 'doorOpenFailure',
    label: 'Falha de Abertura',
    Icon: IconAlertTriangle,
    tone: 'warning'
  },
  { key: 'tampered', label: 'Violação', Icon: IconAlertOctagon, tone: 'error' }
]

interface StatCardsGridProps {
  stats?: ITransactionStats
}

/** Grade dos indicadores agregados do período (reaproveita o StatCard comum). */
const StatCardsGrid: FC<StatCardsGridProps> = ({ stats }) => {
  const summary = stats?.summary

  return (
    <div className="flex flex-wrap gap-3">
      {CARDS.map(({ key, label, Icon, tone }) => (
        <StatCard
          key={key}
          icon={<Icon size={16} />}
          label={label}
          tone={tone}
          value={summary?.[key] ?? 0}
        />
      ))}
    </div>
  )
}

export { StatCardsGrid }
