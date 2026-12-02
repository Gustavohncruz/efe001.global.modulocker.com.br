import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import {
  notificationStatusLabel,
  notificationStatusTone
} from '@/helpers/platform-notifications'
import type { IPlatformNotificationRecipient } from '../../types'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

const formatDate = (date: string | null) =>
  date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-'

export const recipientColumns = (
  theme: Theme,
  userNameById: Map<string, string>
): DataTableColumn<IPlatformNotificationRecipient>[] => [
  {
    id: 'destinatario',
    header: 'Destinatário',
    cell: (recipient) =>
      userNameById.get(recipient.userId) ?? (
        <span className="text-xs" style={MONO}>
          {recipient.userId}
        </span>
      )
  },
  {
    id: 'status',
    header: 'Situação',
    width: 120,
    cell: (recipient) => (
      <StatusBadge tone={notificationStatusTone[recipient.status]}>
        {notificationStatusLabel[recipient.status]}
      </StatusBadge>
    )
  },
  {
    id: 'quando',
    header: 'Última mudança',
    width: 150,
    cell: (recipient) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {formatDate(
          recipient.deletedAt ?? recipient.acceptedAt ?? recipient.readAt
        )}
      </span>
    )
  }
]
