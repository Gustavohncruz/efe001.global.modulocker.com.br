import dayjs from 'dayjs'
import { IconClock } from '@tabler/icons-react'
import {
  ProgressBar,
  StatusBadge,
  type DataTableColumn,
  type ProgressStatus
} from '@/components/common'
import type { Theme } from '@/theme'
import {
  isPlatformMigrationScheduled,
  platformMigrationExecutionPercent,
  platformMigrationModeLabel,
  PlatformMigrationMode,
  type IPlatformMigration
} from '../../types'
import { MigrationStateBadge } from './state-badge'

// Data de execução: se ainda não iniciou e o initAt é futuro, o agendamento
// ganha destaque — é a única linha da listagem que o operador ainda controla.
const renderSchedule = (migration: IPlatformMigration) => {
  const at = migration.initAt ? dayjs(migration.initAt) : null

  if (!at) return <span>—</span>

  if (isPlatformMigrationScheduled(migration)) {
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

// Progresso de EXECUÇÃO (itens já terminados, com sucesso ou falha, sobre o
// total). As contagens já vêm prontas na listagem — não é preciso carregar os
// itens de cada campanha.
const progressOf = (migration: IPlatformMigration) => {
  const total = migration.itemsTotal ?? 0
  const failed = migration.failedCount ?? 0
  const completed = (migration.successCount ?? 0) + failed
  const percent = platformMigrationExecutionPercent(migration)

  return {
    percent,
    status: (failed > 0
      ? 'error'
      : completed === total && total
        ? 'success'
        : 'primary') as ProgressStatus,
    running: Boolean(total) && completed < total && failed === 0,
    label: total ? `${completed}/${total}` : '—'
  }
}

export const migrationColumns = (
  theme: Theme
): DataTableColumn<IPlatformMigration>[] => [
  {
    id: 'publicCode',
    header: 'Código',
    width: 120,
    cell: (migration) => (
      <span className="font-semibold">{migration.publicCode || '—'}</span>
    )
  },
  {
    id: 'description',
    header: 'Descrição',
    cell: (migration) => (
      <span className="block max-w-xs truncate" title={migration.description}>
        {migration.description || '—'}
      </span>
    )
  },
  {
    id: 'migrationMode',
    header: 'Modo',
    width: 130,
    cell: (migration) => (
      <StatusBadge
        tone={
          migration.migrationMode === PlatformMigrationMode.newSerial
            ? 'warning'
            : 'default'
        }
      >
        {platformMigrationModeLabel(migration.migrationMode)}
      </StatusBadge>
    )
  },
  {
    id: 'evoArtifactVersion',
    header: 'APK do EVO',
    width: 140,
    cell: (migration) => (
      <span className="font-mono whitespace-nowrap">
        {migration.evoArtifactVersion || '—'}
      </span>
    )
  },
  {
    id: 'progress',
    header: '% Execução',
    width: 180,
    cell: (migration) => {
      const { percent, status, running, label } = progressOf(migration)
      return (
        <div className="flex items-center gap-2">
          <ProgressBar
            value={percent}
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
    id: 'itemsTotal',
    header: 'Dispositivos',
    width: 120,
    align: 'center',
    cell: (migration) => migration.itemsTotal ?? 0
  },
  {
    id: 'initAt',
    header: 'Execução',
    width: 190,
    cell: (migration) => renderSchedule(migration)
  },
  {
    id: 'createdAt',
    header: 'Criada em',
    width: 160,
    cell: (migration) => (
      <span className="whitespace-nowrap">
        {dayjs(migration.createdAt).format('DD/MM/YYYY HH:mm')}
      </span>
    )
  },
  {
    id: 'migrationState',
    header: 'Resultado',
    width: 160,
    cell: (migration) => <MigrationStateBadge state={migration.migrationState} />
  }
]
