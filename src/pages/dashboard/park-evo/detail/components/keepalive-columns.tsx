import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { ParkKeepaliveChange } from '@/pages/dashboard/types'
import { formatDateTime } from '../../helpers'
import { numero } from '../helpers'

export const keepaliveColumns: DataTableColumn<ParkKeepaliveChange>[] = [
  {
    id: 'occurredAt',
    header: 'Quando',
    cell: (row) => (
      <span className="tabular-nums">{formatDateTime(row.occurredAt)}</span>
    )
  },
  {
    id: 'alive',
    header: 'Estado',
    cell: (row) => (
      <StatusBadge tone={row.alive ? 'success' : 'error'} dot>
        {row.alive ? 'Conectado' : 'Desconectado'}
      </StatusBadge>
    )
  },
  {
    id: 'last',
    header: 'Último keepalive',
    cell: (row) => formatDateTime(row.lastKeepaliveAt)
  },
  {
    id: 'missed',
    header: 'Ciclos perdidos',
    cell: (row) => numero(row.missedCount)
  }
]
