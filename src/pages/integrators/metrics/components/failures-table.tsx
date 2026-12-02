import { type FC, useMemo } from 'react'
import { IconWorldSearch } from '@tabler/icons-react'
import {
  DataTable,
  IconButton,
  StatusBadge,
  Tooltip,
  type DataTableColumn
} from '@/components/common'
import { useTheme, type Theme } from '@/theme'
import type {
  FailureSource,
  IFailureRow,
  IntegratorWindow
} from '@/pages/integrators/types'
import { useServicesGetIntegratorFailures } from '../services'
import { dataHora, httpTone, numero, useMetricsPaging } from '../helpers'

interface FailuresTableProps {
  window: IntegratorWindow
  source?: FailureSource
  search?: string
  integratorId?: number
  onTrace?: (uuid: string) => void
}

const columns = (theme: Theme): DataTableColumn<IFailureRow>[] => [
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
    id: 'source',
    header: 'Origem',
    cell: (row) => (
      <StatusBadge tone={row.source === 'inbound' ? 'warning' : 'default'}>
        {row.source === 'inbound' ? 'recebida' : 'enviada'}
      </StatusBadge>
    )
  },
  {
    id: 'integratorName',
    header: 'Parceiro',
    cell: (row) => <span className="text-xs">{row.integratorName || '—'}</span>
  },
  {
    id: 'url',
    header: 'URL',
    width: 360,
    cell: (row) => (
      <Tooltip text={row.url || '—'}>
        <span
          className="block max-w-88 truncate text-[12px] font-mono"
          style={{ color: theme.text.opacity }}
        >
          {row.method ? `${row.method} ` : ''}
          {row.url?.toLowerCase() || '—'}
        </span>
      </Tooltip>
    )
  },
  {
    id: 'resCode',
    header: 'Código',
    cell: (row) => (
      <StatusBadge tone={httpTone(row.resCode)}>
        {row.resCode || 'sem resposta'}
      </StatusBadge>
    )
  },
  {
    id: 'latencyMs',
    header: 'Latência',
    align: 'right',
    cell: (row) => (
      <span
        className="text-xs tabular-nums"
        style={{ color: theme.text.opacity }}
      >
        {row.latencyMs !== undefined ? `${numero(row.latencyMs)} ms` : '—'}
      </span>
    )
  }
]

/**
 * Falhas nas duas direções, no mesmo shape.
 *
 * `outbound` são callbacks que o parceiro recusou; `inbound` são requisições
 * dele que a nossa API recusou. A coluna Origem existe justamente porque, em
 * `all`, as duas convivem na mesma lista.
 */
const FailuresTable: FC<FailuresTableProps> = ({
  window,
  source = 'all',
  search,
  integratorId,
  onTrace
}) => {
  const { theme } = useTheme()
  const { page, limit } = useMetricsPaging()

  const { failures, failuresInfo, loadingFailures, refreshingFailures } =
    useServicesGetIntegratorFailures({
      window,
      source,
      search: search || undefined,
      integratorId,
      page,
      limit
    })

  const cols = useMemo(() => columns(theme), [theme])

  return (
    <DataTable<IFailureRow>
      columns={cols}
      data={failures}
      getRowKey={(row, index) => String(row.id ?? index)}
      loading={loadingFailures || refreshingFailures}
      paginationInfo={failuresInfo}
      minWidth={1080}
      renderRowAction={(row) =>
        // Só o outbound tem notificação para rastrear: a tabela de log de
        // entrada não guarda vínculo com tbl_008.
        row.transactionUuid && onTrace ? (
          <Tooltip text="Ver rastro da chamada" direction="left">
            <IconButton onClick={() => onTrace(row.transactionUuid as string)}>
              <IconWorldSearch size={18} color={theme.text.primary} />
            </IconButton>
          </Tooltip>
        ) : null
      }
    />
  )
}

export { FailuresTable }
