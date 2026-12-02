import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import {
  notificationSeverityLabel,
  notificationSeverityTone,
  notificationStatusLabel,
  notificationStatusTone
} from '@/helpers/platform-notifications'
import type { IPlatformNotificationRow } from '@/pages/notifications/types'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

export const adminNotificationColumns = (
  theme: Theme,
  userNameById: Map<string, string>
): DataTableColumn<IPlatformNotificationRow>[] => [
  {
    id: 'notificacao',
    header: 'Notificação',
    cell: (row) => (
      <div className="flex min-w-0 flex-col items-start gap-0.5 text-left">
        <span className="text-sm font-semibold">{row.notification.title}</span>
        <span
          className="line-clamp-1 text-xs"
          style={{ color: theme.text.opacity }}
        >
          {row.notification.body}
        </span>
      </div>
    )
  },
  {
    id: 'destinatario',
    header: 'Destinatário',
    width: 220,
    cell: (row) =>
      userNameById.get(row.userId) ?? (
        <span className="text-xs" style={MONO}>
          {row.userId}
        </span>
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
    id: 'origem',
    header: 'Origem',
    width: 160,
    cell: (row) => (
      <span className="text-xs" style={MONO}>
        {row.notification.source}
      </span>
    )
  },
  {
    id: 'createdAt',
    header: 'Criada em',
    width: 150,
    cell: (row) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {dayjs(row.createdAt).format('DD/MM/YYYY HH:mm')}
      </span>
    )
  }
]
