import { IconReload } from '@tabler/icons-react'
import {
  DataTable,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import { Button } from '@/components/form'
import { useTheme, type Theme } from '@/theme'
import type { PaginationInfo } from '@/types/common'
import {
  PlatformMigrationItemState,
  type IPlatformMigrationItem
} from '../../types'
import { MigrationItemStateBadge } from './state-badge'
import { stepMetaFor } from './step-labels'
import { StepTimeline } from './step-timeline'

interface ItemsTableProps {
  items: IPlatformMigrationItem[]
  /** Migração de novo serial: só aí a coluna de destino tem o que mostrar. */
  showTarget?: boolean
  paginationInfo?: PaginationInfo
  loading?: boolean
  onRetry: (itemId: string) => void
  retrying?: boolean
}

const columns = (
  theme: Theme,
  showTarget: boolean
): DataTableColumn<IPlatformMigrationItem>[] => [
  {
    id: 'serialNumber',
    header: showTarget ? 'Origem' : 'Dispositivo',
    cell: (item) => (
      <span className="font-mono font-semibold">{item.serialNumber}</span>
    )
  },
  ...(showTarget
    ? [
        {
          id: 'targetSerialNumber',
          header: 'Destino',
          cell: (item: IPlatformMigrationItem) =>
            item.targetSerialNumber ? (
              <span className="font-mono font-semibold">
                {item.targetSerialNumber}
              </span>
            ) : (
              <span style={{ color: theme.text.opacity }}>—</span>
            )
        }
      ]
    : []),
  {
    id: 'currentStep',
    header: 'Etapa atual',
    width: 220,
    cell: (item) => {
      if (!item.currentStep)
        return <span style={{ color: theme.text.opacity }}>—</span>

      const meta = stepMetaFor(item.currentStep)
      return (
        <StatusBadge tone={meta.tone} icon={<meta.Icon size={12} />}>
          {meta.label}
        </StatusBadge>
      )
    }
  },
  {
    id: 'attempts',
    header: 'Tent.',
    width: 80,
    align: 'center',
    cell: (item) => item.attempts
  },
  {
    id: 'error',
    header: 'Erro',
    width: 240,
    cell: (item) => {
      if (!item.errorMessage)
        return <span style={{ color: theme.text.opacity }}>—</span>

      return (
        <span
          className="line-clamp-2 text-xs"
          style={{ color: theme.text.error ?? theme.decoration.main }}
          title={item.errorMessage}
        >
          {item.errorMessage}
        </span>
      )
    }
  },
  {
    id: 'itemState',
    header: 'Status',
    width: 160,
    cell: (item) => <MigrationItemStateBadge state={item.itemState} />
  }
]

const ExpandedItem = ({ item }: { item: IPlatformMigrationItem }) => {
  const { theme } = useTheme()
  const stepCount = item.steps?.length ?? 0

  return (
    <div className="p-4">
      <div
        className="mb-2 text-xs font-semibold uppercase tracking-wide"
        style={{ color: theme.text.opacity }}
      >
        Trilha de execução{stepCount ? ` (${stepCount})` : ''}
      </div>
      <StepTimeline item={item} />
    </div>
  )
}

/**
 * Dispositivos da migração. Cada linha abre a trilha de etapas reportadas pelo
 * tablet; o "Refazer" é o único caminho sancionado para redisparar um item.
 */
const ItemsTable = ({
  items,
  showTarget = false,
  paginationInfo,
  loading,
  onRetry,
  retrying
}: ItemsTableProps) => {
  const { theme } = useTheme()

  return (
    <DataTable<IPlatformMigrationItem>
      columns={columns(theme, showTarget)}
      data={items}
      getRowKey={(item) => item.id}
      loading={loading}
      minWidth={980}
      paginated
      paginationInfo={paginationInfo}
      renderExpanded={(item) => <ExpandedItem item={item} />}
      renderRowAction={(item) => (
        <Button
          label="Refazer"
          variant="outline"
          type="button"
          disabled={
            retrying || item.itemState === PlatformMigrationItemState.success
          }
          icon={<IconReload size={14} />}
          onClick={() => onRetry(item.id)}
        />
      )}
    />
  )
}

export { ItemsTable }
