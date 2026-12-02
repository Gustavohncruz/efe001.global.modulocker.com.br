import dayjs from 'dayjs'
import {
  CodeValue,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import type { Theme } from '@/theme'
import type { HookRouteRow } from '../helpers'

export const routeColumns = (theme: Theme): DataTableColumn<HookRouteRow>[] => [
  {
    id: 'arg',
    header: 'Rota',
    width: 140,
    cell: (row) => <span className="text-sm font-semibold">{row.arg}</span>
  },
  {
    id: 'url',
    header: 'URL de entrada',
    cell: (row) => <CodeValue valueType="copy">{row.inboundUrl}</CodeValue>
  },
  {
    id: 'modo',
    header: 'Repasse',
    width: 220,
    cell: (row) =>
      row.sendToQueue ? (
        <div className="flex min-w-0 flex-col items-start gap-0.5 text-left">
          <StatusBadge tone="primary">Fila RabbitMQ</StatusBadge>
          <span
            className="truncate font-mono text-xs"
            style={{ color: theme.text.opacity }}
          >
            {row.exchange ?? '-'} · {row.routingKey ?? '-'}
          </span>
        </div>
      ) : (
        <StatusBadge tone="default">Só registro</StatusBadge>
      )
  },
  {
    id: 'auth',
    header: 'Autenticação',
    width: 200,
    cell: (row) =>
      row.useHeader ? (
        <div className="flex min-w-0 flex-col items-start gap-0.5 text-left">
          <StatusBadge tone={row.hasHeaderValue ? 'success' : 'error'}>
            Token no header
          </StatusBadge>
          <span
            className="truncate font-mono text-xs"
            style={{ color: theme.text.opacity }}
          >
            {row.headerName ?? '-'}
          </span>
        </div>
      ) : (
        <StatusBadge tone="default">
          {row.hasHeaderValue ? 'Verify token' : 'Sem autenticação'}
        </StatusBadge>
      )
  },
  {
    id: 'lastAt',
    header: 'Última chamada',
    width: 150,
    cell: (row) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {row.lastAt ? dayjs(row.lastAt).format('DD/MM/YYYY HH:mm') : '-'}
      </span>
    )
  },
  {
    id: 'last24h',
    header: '24 h',
    width: 80,
    align: 'right',
    cell: (row) => row.last24h.toLocaleString('pt-BR')
  },
  {
    id: 'last7d',
    header: '7 dias',
    width: 90,
    align: 'right',
    cell: (row) => row.last7d.toLocaleString('pt-BR')
  }
]
