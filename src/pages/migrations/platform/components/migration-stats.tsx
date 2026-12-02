import type { FC } from 'react'
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconDeviceMobile,
  IconProgress
} from '@tabler/icons-react'
import { ProgressBar, StatCard } from '@/components/common'
import { useTheme } from '@/theme'
import {
  platformMigrationExecutionPercent,
  type IPlatformMigration
} from '../../types'

interface MigrationStatsProps {
  migration: IPlatformMigration
}

/**
 * Leitura de dois segundos da campanha ("está indo bem?"). Sai das contagens do
 * próprio detalhe — não depende de carregar o lote de itens.
 */
const MigrationStats: FC<MigrationStatsProps> = ({ migration }) => {
  const { theme } = useTheme()

  const total = migration.itemsTotal ?? 0
  const success = migration.successCount ?? 0
  const failed = migration.failedCount ?? 0
  const running = Math.max(0, total - success - failed)
  const percent = platformMigrationExecutionPercent(migration)

  const segments = [
    {
      key: 'success',
      label: 'Concluído',
      count: success,
      color: theme.text.success ?? theme.decoration.main
    },
    {
      key: 'failed',
      label: 'Falhou',
      count: failed,
      color: theme.text.error ?? theme.decoration.main
    },
    {
      key: 'running',
      label: 'Em andamento',
      count: running,
      color: theme.decoration.main
    }
  ]

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <StatCard
          icon={<IconDeviceMobile size={16} />}
          label="Dispositivos"
          value={total}
        />
        <StatCard
          icon={<IconCircleCheck size={16} />}
          label="Concluídos"
          value={success}
          tone="success"
        />
        <StatCard
          icon={<IconProgress size={16} />}
          label="Em andamento"
          value={running}
          tone="primary"
        />
        <StatCard
          icon={<IconAlertTriangle size={16} />}
          label="Falhas"
          value={failed}
          tone="error"
        />
      </div>

      <div
        className="flex flex-col gap-3 rounded-xl border p-4"
        style={{
          backgroundColor: theme.background.primary,
          borderColor: theme.border.secondary
        }}
      >
        <div className="flex items-baseline justify-between gap-2">
          <span
            className="text-xs font-semibold uppercase"
            style={{ color: theme.text.opacity }}
          >
            Progresso da execução
          </span>
          <span
            className="text-xl font-bold"
            style={{ color: theme.decoration.main }}
          >
            {percent}%
          </span>
        </div>

        <ProgressBar
          value={percent}
          status={percent >= 100 ? 'success' : 'primary'}
          animated={percent > 0 && percent < 100}
          height={10}
        />

        <div className="flex flex-wrap gap-4">
          {segments.map((segment) => (
            <span key={segment.key} className="flex items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: segment.color }}
              />
              <span style={{ color: theme.text.opacity }}>{segment.label}</span>
              <span className="font-semibold">{segment.count}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export { MigrationStats }
