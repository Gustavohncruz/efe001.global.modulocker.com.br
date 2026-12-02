import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { IModulockerLogListItem } from '../../types'

export const modulockerColumns = (): DataTableColumn<IModulockerLogListItem>[] => [
  {
    id: 'modulocker',
    header: 'Modulocker',
    width: 160,
    cell: (log) => (
      <span className="block max-w-40 truncate font-semibold" title={log.modulocker}>
        {log.modulocker || '-'}
      </span>
    )
  },
  {
    id: 'timestamp',
    header: 'Timestamp',
    width: 180,
    cell: (log) => (
      <span className="whitespace-nowrap">
        {log.timestamp
          ? dayjs(log.timestamp).format('DD/MM/YYYY HH:mm:ss')
          : '-'}
      </span>
    )
  },
  {
    id: 'tag',
    header: 'Tag',
    width: 150,
    cell: (log) =>
      log.tag ? (
        <StatusBadge tone="default" dot>
          {log.tag.toUpperCase()}
        </StatusBadge>
      ) : (
        <span>-</span>
      )
  },
  {
    id: 'message',
    header: 'Mensagem',
    cell: (log) => (
      <span className="block truncate" title={log.message}>
        {log.message || '-'}
      </span>
    )
  }
]
