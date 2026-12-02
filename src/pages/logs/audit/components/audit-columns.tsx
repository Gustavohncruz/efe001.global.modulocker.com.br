import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { IAuditLogListItem } from '../../types'
import {
  getAuditOperationLabel,
  getAuditOperationTone
} from './operation-labels'

export const auditColumns = (): DataTableColumn<IAuditLogListItem>[] => [
  {
    id: 'occurredAt',
    header: 'Data/Hora',
    width: 180,
    cell: (log) => (
      <span className="whitespace-nowrap">
        {log.occurredAt
          ? dayjs(log.occurredAt).format('DD/MM/YYYY HH:mm:ss')
          : '-'}
      </span>
    )
  },
  {
    id: 'entity',
    header: 'Entidade',
    cell: (log) => (
      <span
        className="block max-w-xs truncate font-semibold"
        title={log.entity}
      >
        {log.entity || '-'}
      </span>
    )
  },
  {
    id: 'operation',
    header: 'Operação',
    width: 150,
    cell: (log) => (
      <StatusBadge tone={getAuditOperationTone(log.operation)} dot>
        {getAuditOperationLabel(log.operation)}
      </StatusBadge>
    )
  },
  {
    id: 'user',
    header: 'Usuário',
    width: 260,
    cell: (log) => (
      <span
        className="block max-w-[240px] truncate"
        title={log.userEmail?.toUpperCase() ?? ''}
      >
        {log.userName.toUpperCase() || '-'}
      </span>
    )
  }
]
