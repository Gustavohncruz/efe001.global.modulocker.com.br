import type { FC, ReactNode } from 'react'
import {
  IconClockHour4,
  IconMailbox,
  IconShieldX,
  IconUsers,
  IconWifi,
  IconWifiOff
} from '@tabler/icons-react'
import { SkeletonCard, StatCard, type StatTone } from '@/components/common'
import type { ILegacyDashboardKpis } from '@/pages/legacy/types'

/**
 * @param minutes tempo em minutos; `null` quando não houve retirada no período
 * @returns duração legível ("45 min", "2 h 05 min") ou `'—'`
 */
const formatMinutes = (minutes: number | null | undefined) => {
  if (minutes == null) return '—'
  const rounded = Math.round(minutes)
  if (rounded < 60) return `${rounded} min`
  const hours = Math.floor(rounded / 60)
  const rest = rounded % 60
  return rest ? `${hours} h ${String(rest).padStart(2, '0')} min` : `${hours} h`
}

const CARDS: {
  key: string
  label: string
  Icon: typeof IconMailbox
  tone: StatTone
  value: (kpis?: ILegacyDashboardKpis) => ReactNode
}[] = [
  {
    key: 'awaitingPickup',
    label: 'Aguardando Retirada',
    Icon: IconMailbox,
    tone: 'warning',
    value: (kpis) => kpis?.awaitingPickup.total ?? 0
  },
  {
    key: 'violatedBoxes',
    label: 'Boxes Violados',
    Icon: IconShieldX,
    tone: 'error',
    value: (kpis) => kpis?.occupancy.byStatus['8'] ?? 0
  },
  {
    key: 'averagePickup',
    label: 'Tempo Médio de Retirada',
    Icon: IconClockHour4,
    tone: 'primary',
    value: (kpis) => formatMinutes(kpis?.pickups.averageMinutes)
  },
  {
    key: 'activeUsers',
    label: 'Usuários Ativos',
    Icon: IconUsers,
    tone: 'primary',
    value: (kpis) => kpis?.activeUsers ?? 0
  },
  {
    key: 'online',
    label: 'Modulockers Online',
    Icon: IconWifi,
    tone: 'success',
    value: (kpis) => kpis?.modulockers.online ?? 0
  },
  {
    key: 'offline',
    label: 'Modulockers Offline',
    Icon: IconWifiOff,
    tone: 'error',
    value: (kpis) => kpis?.modulockers.offline ?? 0
  }
]

interface KpiCardsGridProps {
  kpis?: ILegacyDashboardKpis
  loading?: boolean
}

const KpiCardsGrid: FC<KpiCardsGridProps> = ({ kpis, loading }) => (
  <div className="flex flex-wrap gap-3">
    {CARDS.map(({ key, label, Icon, tone, value }) =>
      loading ? (
        <SkeletonCard key={key} mode="stat" />
      ) : (
        <StatCard
          key={key}
          icon={<Icon size={16} />}
          label={label}
          tone={tone}
          value={value(kpis)}
        />
      )
    )}
  </div>
)

export { KpiCardsGrid }
