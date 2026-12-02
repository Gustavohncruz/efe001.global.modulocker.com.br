import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import { Checkbox } from '@/components/form'
import type { Theme } from '@/theme'
import {
  notificationSeverityLabel,
  notificationSeverityTone,
  notificationStatusLabel,
  notificationStatusTone
} from '@/helpers/platform-notifications'
import type { IPlatformNotificationRow } from '../types'

interface NotificationColumnsOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
}

export const notificationColumns = (
  theme: Theme,
  options: NotificationColumnsOptions
): DataTableColumn<IPlatformNotificationRow>[] => [
  {
    id: 'selecao',
    header: '',
    width: 48,
    cell: (row) => (
      <div onClick={(event) => event.stopPropagation()}>
        <Checkbox
          checked={options.selectedItems.includes(row.id)}
          onCheck={() => options.onSelectItem(row.id)}
        />
      </div>
    )
  },
  {
    id: 'notificacao',
    header: 'Notificação',
    cell: (row) => (
      <div className="flex min-w-0 flex-col items-start gap-0.5 text-left">
        <span
          className={`text-sm ${row.status === 'pending' ? 'font-semibold' : ''}`}
        >
          {row.notification.title}
        </span>
        <span
          className="line-clamp-2 text-xs"
          style={{ color: theme.text.opacity }}
        >
          {row.notification.body}
        </span>
      </div>
    )
  },
  {
    id: 'gravidade',
    header: 'Gravidade',
    width: 140,
    cell: (row) => (
      <StatusBadge
        tone={notificationSeverityTone[row.notification.severity]}
        dot
      >
        {notificationSeverityLabel[row.notification.severity]}
      </StatusBadge>
    )
  },
  {
    id: 'status',
    header: 'Situação',
    width: 130,
    cell: (row) => (
      <StatusBadge tone={notificationStatusTone[row.status]}>
        {notificationStatusLabel[row.status]}
      </StatusBadge>
    )
  },
  {
    id: 'createdAt',
    header: 'Recebida em',
    width: 160,
    cell: (row) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {dayjs(row.createdAt).format('DD/MM/YYYY HH:mm')}
      </span>
    )
  }
]
