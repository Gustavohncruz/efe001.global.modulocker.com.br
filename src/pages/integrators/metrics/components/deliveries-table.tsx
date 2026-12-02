import { type FC, useMemo } from 'react'
import { IconWorldSearch } from '@tabler/icons-react'
import {
  DataTable,
  IconButton,
  Tooltip,
  type DataTableColumn
} from '@/components/common'
import { useTheme, type Theme } from '@/theme'
import type {
  DeliveryStatusFilter,
  IDeliveryRow,
  IntegratorWindow
} from '@/pages/integrators/types'
import { useServicesGetIntegratorDeliveries } from '../services'
import { dataHora, useMetricsPaging } from '../helpers'
import { ProblemPills } from './problem-pills'

interface DeliveriesTableProps {
  window: IntegratorWindow
  status?: DeliveryStatusFilter
  search?: string
  integratorId?: number
  /** Abre o rastro da notificação. */
  onTrace?: (uuid: string) => void
}

const columns = (theme: Theme): DataTableColumn<IDeliveryRow>[] => [
  {
    id: 'timestamp',
    header: 'Quando',
    cell: (row) => (
      <span
        className="text-xs font-medium whitespace-nowrap"
        style={{ color: theme.text.primary }}
      >
        {dataHora(row.timestamp)}
      </span>
    )
  },
  {
    id: 'integratorName',
    header: 'Parceiro',
    cell: (row) => <span className="text-xs">{row.integratorName || '—'}</span>
  },
  {
    id: 'condoname',
    header: 'Condomínio',
    width: 240,
    cell: (row) => (
      <div className="flex min-w-0 max-w-56 flex-col gap-0.5">
        <span className="truncate text-xs">{row.condoname || '—'}</span>
        <Tooltip text={row.modulocker || '—'}>
          <span
            className="block truncate text-[11px] font-mono"
            style={{ color: theme.text.opacity }}
          >
            {row.modulocker || '—'}
          </span>
        </Tooltip>
      </div>
    )
  },
  {
    id: 'username',
    header: 'Destinatário',
    cell: (row) => <span className="text-xs">{row.username || '—'}</span>
  },
  {
    id: 'operation',
    header: 'Operação',
    cell: (row) => (
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {row.operation || '—'}
      </span>
    )
  },
  {
    id: 'problemTypes',
    header: 'Estado',
    cell: (row) => (
      <div className="flex flex-col gap-1">
        <ProblemPills types={row.problemTypes} />
        {/* Quando a entrega saiu, o horário dela é o dado que fecha a linha —
            `timestamp` é a criação da notificação, não o envio. */}
        {row.sended && row.sendedAt && (
          <span
            className="text-[11px] whitespace-nowrap"
            style={{ color: theme.text.opacity }}
          >
            enviada em {dataHora(row.sendedAt)}
          </span>
        )}
        {row.errorOnSend && (
          <span
            className="text-[11px] whitespace-nowrap"
            style={{ color: theme.text.opacity }}
          >
            erro registrado no envio
          </span>
        )}
      </div>
    )
  }
]

/**
 * Notificações — a mesma tabela serve à aba Entregas (status `all`), à aba
 * Problemas (status `problem` ou um tipo) e ao resultado da busca do rastro.
 * O que muda é filtro; o endpoint é sempre /deliveries.
 */
const DeliveriesTable: FC<DeliveriesTableProps> = ({
  window,
  status = 'all',
  search,
  integratorId,
  onTrace
}) => {
  const { theme } = useTheme()
  const { page, limit } = useMetricsPaging()

  const {
    deliveries,
    deliveriesInfo,
    loadingDeliveries,
    refreshingDeliveries
  } = useServicesGetIntegratorDeliveries({
    window,
    status,
    search: search || undefined,
    integratorId,
    page,
    limit
  })

  const cols = useMemo(() => columns(theme), [theme])

  return (
    <DataTable<IDeliveryRow>
      columns={cols}
      data={deliveries}
      getRowKey={(row, index) => row.uuid ?? String(row.id ?? index)}
      loading={loadingDeliveries || refreshingDeliveries}
      paginationInfo={deliveriesInfo}
      minWidth={1020}
      renderRowAction={(row) =>
        row.uuid && onTrace ? (
          <Tooltip text="Ver rastro da chamada" direction="left">
            <IconButton onClick={() => onTrace(row.uuid as string)}>
              <IconWorldSearch size={18} color={theme.text.primary} />
            </IconButton>
          </Tooltip>
        ) : null
      }
    />
  )
}

export { DeliveriesTable }
