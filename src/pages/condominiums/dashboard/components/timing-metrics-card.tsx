import type { FC } from 'react'
import { IconDoorEnter, IconHourglass, IconLockOpen } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import type { ITransactionStats } from '../types'
import { MetricTile } from './metric-tile'

/**
 * Converte segundos num rótulo legível (95 → "1min 35s", 7320 → "2h 2min").
 * Retorna "—" quando não há amostra (null/undefined ou não positivo).
 */
const formatDuration = (seconds?: number | null): string => {
  if (seconds == null || seconds <= 0) return '—'
  const totalMinutes = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  if (totalMinutes === 0) return `${secs}s`
  if (totalMinutes < 60)
    return secs > 0 ? `${totalMinutes}min ${secs}s` : `${totalMinutes}min`
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`
}

interface TimingMetricsCardProps {
  summary?: ITransactionStats['summary']
}

/** Card de estatísticas de uso: tempos médios de porta aberta e permanência. */
const TimingMetricsCard: FC<TimingMetricsCardProps> = ({ summary }) => {
  const { theme } = useTheme()

  const dwellRange =
    summary && (summary.dwellMinSec > 0 || summary.dwellMaxSec > 0)
      ? `${formatDuration(summary.dwellMinSec)} – ${formatDuration(summary.dwellMaxSec)}`
      : undefined

  return (
    <div
      className="flex flex-col gap-4 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex flex-col">
        <span
          className="text-base font-semibold"
          style={{ color: theme.text.primary }}
        >
          Estatísticas de uso
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Tempo médio nas entregas
        </span>
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        <MetricTile
          title="Porta aberta na entrega"
          value={formatDuration(summary?.deliveryDoorMedianSec)}
          caption="Tempo com a porta aberta na entrega"
          icon={<IconDoorEnter size={18} />}
          color={theme.decoration.main}
        />
        <MetricTile
          title="Porta aberta na retirada"
          value={formatDuration(summary?.pickupDoorMedianSec)}
          caption="Tempo com a porta aberta na retirada"
          icon={<IconLockOpen size={18} />}
          color={theme.text.success ?? theme.decoration.main}
        />
        <MetricTile
          title="Período de permanência"
          value={formatDuration(summary?.dwellMedianSec)}
          caption={dwellRange && `Variação: ${dwellRange}`}
          icon={<IconHourglass size={18} />}
          color={theme.text.warning ?? theme.decoration.main}
        />
      </div>
    </div>
  )
}

export { TimingMetricsCard }
