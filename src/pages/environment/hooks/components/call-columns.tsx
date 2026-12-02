import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { IHookCall } from '@/pages/environment/types'
import type { Theme } from '@/theme'

export const callColumns = (theme: Theme): DataTableColumn<IHookCall>[] => [
  {
    id: 'createdAt',
    header: 'Recebida em',
    width: 170,
    cell: (row) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {dayjs(row.createdAt).format('DD/MM/YYYY HH:mm:ss')}
      </span>
    )
  },
  {
    id: 'arg',
    header: 'Rota',
    width: 140,
    cell: (row) => (
      <span className="text-sm font-semibold">{row.arg ?? '-'}</span>
    )
  },
  {
    id: 'from',
    header: 'Origem',
    width: 160,
    cell: (row) => <span className="font-mono text-xs">{row.from ?? '-'}</span>
  },
  {
    id: 'data',
    header: 'Payload',
    cellClassName: 'w-full max-w-0',
    cell: (row) => (
      <span
        className="block truncate font-mono text-xs"
        style={{ color: theme.text.opacity }}
      >
        {JSON.stringify(row.data) ?? '-'}
      </span>
    )
  }
]
