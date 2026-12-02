import type { FC, ReactNode } from 'react'
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconCircleX,
  IconClock,
  IconPercentage,
  IconScan
} from '@tabler/icons-react'
import { SkeletonCard, StatCard, type StatTone } from '@/components/common'
import type { IOcrCaptureStats } from '../../types'
import { formatAverageTime, formatHitRate } from '../helpers'

interface OcrStatsProps {
  stats?: IOcrCaptureStats
  loading?: boolean
}

const OcrStats: FC<OcrStatsProps> = ({ stats, loading = false }) => {
  const cards: {
    label: string
    icon: ReactNode
    tone: StatTone
    value: ReactNode
  }[] = [
    {
      label: 'Total de capturas',
      icon: <IconScan size={16} />,
      tone: 'default',
      value: stats?.total ?? 0
    },
    {
      label: 'Acertos 100%',
      icon: <IconCircleCheck size={16} />,
      tone: 'success',
      value: stats?.confident ?? 0
    },
    {
      label: 'Incertezas',
      icon: <IconAlertTriangle size={16} />,
      tone: 'warning',
      value: stats?.ambiguous ?? 0
    },
    {
      label: 'Falhas',
      icon: <IconCircleX size={16} />,
      tone: 'error',
      value: stats?.notFound ?? 0
    },
    {
      label: 'Taxa de acerto',
      icon: <IconPercentage size={16} />,
      tone: 'primary',
      value: formatHitRate(stats)
    },
    {
      label: 'Tempo médio',
      icon: <IconClock size={16} />,
      tone: 'default',
      value: formatAverageTime(stats)
    }
  ]

  return (
    <div className="flex flex-wrap gap-3">
      {cards.map((card) =>
        loading && !stats ? (
          <SkeletonCard key={card.label} mode="stat" />
        ) : (
          <StatCard
            key={card.label}
            icon={card.icon}
            label={card.label}
            tone={card.tone}
            value={card.value}
          />
        )
      )}
    </div>
  )
}

export { OcrStats }
