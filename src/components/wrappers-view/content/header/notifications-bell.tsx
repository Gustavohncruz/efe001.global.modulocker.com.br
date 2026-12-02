import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconBell, IconCheck } from '@tabler/icons-react'
import {
  Badge,
  ContextMenu,
  EmptyState,
  IconButton,
  IconTextButton,
  SkeletonBlock,
  Tooltip
} from '@/components/common'
import { useMqttTopic } from '@/hooks/useMqtt'
import { appDataStore, loginStore } from '@/store'
import { useTheme } from '@/theme'
import {
  PLATFORM_NOTIFICATIONS_UNREAD_ENDPOINT,
  useGetPlatformNotificationsService,
  useGetPlatformNotificationsUnreadCountService,
  usePostPlatformNotificationsActionService,
  useRevalidatePlatformNotificationsService
} from '@/services/notifications'
import {
  isRelativeRoute,
  notificationAge,
  notificationSeverityTone
} from '@/helpers/platform-notifications'
import type { IPlatformNotificationRow } from '@/pages/notifications/types'

const LATEST_PARAMS = { limit: 10, offset: 0 }

const NotificationsBellMenu = () => {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const userId = loginStore((state) => state.user?.id)

  const { data: unread } = useGetPlatformNotificationsUnreadCountService({
    refreshInterval: 60_000,
    revalidateOnFocus: true
  })
  const { data: latest, isLoading: loadingLatest } =
    useGetPlatformNotificationsService(LATEST_PARAMS, { enabled: isOpen })
  const { mutate: runAction } = usePostPlatformNotificationsActionService()
  const revalidate = useRevalidatePlatformNotificationsService()

  useMqttTopic(userId ? `ews/notifications/user/${userId}` : undefined, () => {
    revalidate()
  })

  const toneColor = {
    default: theme.text.opacity,
    primary: theme.decoration.main,
    success: theme.text.success,
    warning: theme.text.warning,
    error: theme.text.error
  }

  const open = async (row: IPlatformNotificationRow) => {
    setIsOpen(false)

    if (row.status === 'pending') {
      await runAction('read', [row.id])
      revalidate()
    }

    if (isRelativeRoute(row.notification.route)) {
      navigate(row.notification.route)
    }
  }

  const accept = async (row: IPlatformNotificationRow) => {
    await runAction('accept', [row.id])
    revalidate()
  }

  const rows = latest?.data ?? []

  return (
    <div ref={containerRef} className="relative flex">
      <Tooltip text="Notificações">
        <IconButton
          aria-label="Notificações"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <Badge count={unread?.count} max={99}>
            <IconBell size={22} color={theme.text.primary} />
          </Badge>
        </IconButton>
      </Tooltip>

      <ContextMenu
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        containerRef={containerRef}
        size="md"
      >
        <div
          className="flex items-center justify-between gap-3 px-4 pb-2 text-sm font-semibold"
          style={{ color: theme.text.primary }}
        >
          Notificações
          {!!unread?.count && (
            <span
              className="text-xs font-normal"
              style={{ color: theme.text.opacity }}
            >
              {unread.count} não lida(s)
            </span>
          )}
        </div>

        <div className="flex max-h-96 flex-col overflow-y-auto">
          {loadingLatest &&
            Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex flex-col gap-2 px-4 py-3">
                <SkeletonBlock className="h-3.5 w-40" />
                <SkeletonBlock className="h-3 w-60" />
              </div>
            ))}

          {!loadingLatest && !rows.length && (
            <div className="px-3 pb-2">
              <EmptyState
                message="Nenhuma notificação"
                icon={<IconBell size={24} />}
              />
            </div>
          )}

          {rows.map((row) => (
            <div
              key={row.id}
              role="button"
              tabIndex={0}
              onClick={() => open(row)}
              onKeyDown={(event) => event.key === 'Enter' && open(row)}
              className="flex cursor-pointer gap-3 border-t px-4 py-3 text-left transition-colors hover:bg-black/5"
              style={{ borderColor: theme.border.secondary }}
            >
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    toneColor[
                      notificationSeverityTone[row.notification.severity]
                    ]
                }}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span
                  className={`truncate text-sm ${row.status === 'pending' ? 'font-semibold' : ''}`}
                  style={{ color: theme.text.primary }}
                >
                  {row.notification.title}
                </span>
                <span
                  className="truncate text-xs"
                  style={{ color: theme.text.opacity }}
                >
                  {row.notification.body}
                </span>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px]"
                    style={{ color: theme.text.opacity }}
                  >
                    {notificationAge(row.createdAt)}
                  </span>
                  {row.status !== 'accepted' && (
                    <IconTextButton
                      icon={<IconCheck size={14} />}
                      label="Aceitar"
                      color="success"
                      onClick={(event) => {
                        event.stopPropagation()
                        accept(row)
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          className="border-t px-4 pt-2"
          style={{ borderColor: theme.border.secondary }}
        >
          <IconTextButton
            icon={<IconBell size={14} />}
            label="Ver todas"
            onClick={() => {
              setIsOpen(false)
              navigate('/notificacoes')
            }}
          />
        </div>
      </ContextMenu>
    </div>
  )
}

const NotificationsBell = () => {
  const endpoints = appDataStore((state) => state.endpoints)

  if (!endpoints?.includes(PLATFORM_NOTIFICATIONS_UNREAD_ENDPOINT)) return null

  return <NotificationsBellMenu />
}

export { NotificationsBell }
