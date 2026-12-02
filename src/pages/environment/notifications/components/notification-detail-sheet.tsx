import { useMemo, type FC } from 'react'
import dayjs from 'dayjs'
import { IconBell, IconUsers } from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  FieldCard,
  SectionTitle,
  SideSheet,
  SkeletonCard,
  StatusBadge
} from '@/components/common'
import { useTheme } from '@/theme'
import {
  notificationSeverityLabel,
  notificationSeverityTone
} from '@/helpers/platform-notifications'
import { useServicesGetAdminNotification } from '../services'
import { recipientColumns } from './recipient-columns'

interface NotificationDetailSheetProps {
  notificationId?: string
  userNameById: Map<string, string>
  onClose: () => void
}

const NotificationDetailSheet: FC<NotificationDetailSheetProps> = ({
  notificationId,
  userNameById,
  onClose
}) => {
  const { theme } = useTheme()
  const {
    adminNotification,
    adminNotificationError,
    loadingAdminNotification
  } = useServicesGetAdminNotification(notificationId)

  const columns = useMemo(
    () => recipientColumns(theme, userNameById),
    [theme, userNameById]
  )

  const sender = (() => {
    if (!adminNotification) return '-'
    if (adminNotification.senderType === 'system') return 'Sistema'
    const id = adminNotification.senderUserId
    return (id && userNameById.get(id)) ?? id ?? '-'
  })()

  const subject = adminNotification?.subjectType
    ? `${adminNotification.subjectType}: ${adminNotification.subjectLabel ?? adminNotification.subjectId ?? '-'}`
    : '-'

  return (
    <SideSheet
      open={!!notificationId}
      title={adminNotification?.title ?? 'Notificação'}
      subtitle={
        adminNotification
          ? dayjs(adminNotification.createdAt).format('DD/MM/YYYY HH:mm')
          : undefined
      }
      icon={<IconBell size={22} />}
      size="lg"
      onClose={onClose}
    >
      {loadingAdminNotification ||
      (!adminNotification && !adminNotificationError) ? (
        <SkeletonCard mode="section" />
      ) : !adminNotification ? (
        <EmptyState message="Não foi possível carregar a notificação" />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <SectionTitle title="Notificação" icon={<IconBell size={20} />} />
            <FieldCard label="Mensagem" value={adminNotification.body} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FieldCard
                label="Gravidade"
                value={
                  <StatusBadge
                    tone={notificationSeverityTone[adminNotification.severity]}
                    dot
                  >
                    {notificationSeverityLabel[adminNotification.severity]}
                  </StatusBadge>
                }
              />
              <FieldCard label="Origem" value={adminNotification.source} />
              <FieldCard label="Remetente" value={sender} />
              <FieldCard label="Assunto" value={subject} />
              <FieldCard label="Rota" value={adminNotification.route ?? '-'} />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <SectionTitle
              title={`Destinatários (${adminNotification.recipients.length})`}
              icon={<IconUsers size={20} />}
            />
            <DataTable
              data={adminNotification.recipients}
              paginated={false}
              minWidth={480}
              getRowKey={(recipient) => recipient.id}
              columns={columns}
            />
          </div>
        </div>
      )}
    </SideSheet>
  )
}

export { NotificationDetailSheet }
