import { StatusBadge, type DataTableColumn } from '@/components/common'
import {
  formatDateTime,
  formatDuration,
  type BrokerHistoryRow
} from '../../helpers'

export const brokerHistoryColumns: DataTableColumn<BrokerHistoryRow>[] = [
  {
    id: 'occurredAt',
    header: 'Quando',
    cell: (row) => (
      <span className="tabular-nums">{formatDateTime(row.occurredAt)}</span>
    )
  },
  {
    id: 'connected',
    header: 'Estado',
    cell: (row) => (
      <StatusBadge tone={row.connected ? 'success' : 'error'} dot>
        {row.connected ? 'Conectado' : 'Desconectado'}
      </StatusBadge>
    )
  },
  {
    id: 'duration',
    header: 'Duração',
    cell: (row) =>
      `${formatDuration(row.durationSeconds)}${row.atual ? ' (atual)' : ''}`
  }
]
