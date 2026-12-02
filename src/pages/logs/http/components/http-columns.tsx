import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { IHttpLogListItem } from '../../types'
import { getHttpMethodTone, getHttpStatusTone } from './method-labels'

export const httpColumns = (): DataTableColumn<IHttpLogListItem>[] => [
  {
    id: 'createdAt',
    header: 'Recebido em',
    width: 180,
    cell: (log) => (
      <span className="whitespace-nowrap">
        {log.createdAt
          ? dayjs(log.createdAt).format('DD/MM/YYYY HH:mm:ss')
          : '-'}
      </span>
    )
  },
  {
    id: 'path',
    header: 'Path',
    cell: (log) => {
      const path = log.upstreamUri || log.routePath || log.url
      return (
        <span
          className="block max-w-xs truncate font-semibold"
          title={log.url ?? ''}
        >
          {path || '-'}
        </span>
      )
    }
  },
  {
    id: 'method',
    header: 'Método',
    width: 120,
    cell: (log) =>
      log.method ? (
        <StatusBadge tone={getHttpMethodTone(log.method)}>
          {log.method}
        </StatusBadge>
      ) : (
        '-'
      )
  },
  {
    id: 'interval',
    header: 'Intervalo',
    width: 120,
    cell: (log) => (
      <span className="whitespace-nowrap">
        {log.interval !== undefined && log.interval !== null
          ? `${log.interval} ms`
          : '-'}
      </span>
    )
  },
  {
    id: 'resCode',
    header: 'Resultado',
    width: 120,
    cell: (log) =>
      log.resCode ? (
        <StatusBadge tone={getHttpStatusTone(log.resCode)} dot>
          {log.resCode}
        </StatusBadge>
      ) : (
        '-'
      )
  }
]
