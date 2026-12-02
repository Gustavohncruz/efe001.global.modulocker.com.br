import { useMemo, useState } from 'react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  DataTable,
  FilterPills,
  RefreshButton,
  Search,
  type FilterPillOption
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { ADMIN_NOTIFICATIONS_STATUS_KEY } from '@/helpers/platform-notifications'
import { PageTitles } from '@/services/filters'
import { useAppDataStore } from '@/store'
import { useTheme } from '@/theme'
import {
  AdminNotificationsFilters,
  ModalSendNotification,
  NotificationDetailSheet,
  adminNotificationColumns
} from '../components'
import {
  useServicesGetAdminNotifications,
  useServicesGetPlatformUsers
} from '../services'

const SEND_ENDPOINT = 'POST$platform-notifications/admin/send'

const IGNORED_FILTER_KEYS = [ADMIN_NOTIFICATIONS_STATUS_KEY]

const STATUS_PILLS: FilterPillOption[] = [
  { label: 'Todos', attribute: 'status', operator: 'eq', value: 'all' },
  { label: 'Pendentes', attribute: 'status', operator: 'eq', value: 'pending' },
  { label: 'Lidas', attribute: 'status', operator: 'eq', value: 'read' },
  { label: 'Aceitas', attribute: 'status', operator: 'eq', value: 'accepted' }
]

const AdminNotificationsList = () => {
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()
  const { endpoints } = useAppDataStore()

  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sendOpen, setSendOpen] = useState(false)
  const [detailId, setDetailId] = useState<string>()

  const {
    adminNotificationsData,
    adminNotificationsInfo,
    getAdminNotifications,
    loadingAdminNotifications,
    refreshingAdminNotifications
  } = useServicesGetAdminNotifications(activeFilters)
  const fetchingAdminNotifications =
    loadingAdminNotifications || refreshingAdminNotifications

  const { usersOptions, userNameById, loadingUsers } =
    useServicesGetPlatformUsers()

  const columns = useMemo(
    () => adminNotificationColumns(theme, userNameById),
    [theme, userNameById]
  )

  const canSend = endpoints?.includes(SEND_ENDPOINT) ?? false

  return (
    <ContentWrapper contentHeader={commonHeaders.environment.notifications}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            filters={PageTitles.PLATFORM_NOTIFICATIONS_ADMIN}
            noSearchInput
            ignoredFilterKeys={IGNORED_FILTER_KEYS}
            onRefresh={() => getAdminNotifications()}
            refreshing={fetchingAdminNotifications}
            filtersOpen={filtersOpen}
            onToggleFilters={() => setFiltersOpen((prev) => !prev)}
          />
          {canSend && (
            <AddItemButton label="+ Enviar" onClick={() => setSendOpen(true)} />
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="mb-3.5">
            <FilterPills options={STATUS_PILLS} required />
          </div>
          <RefreshButton
            onClick={() => getAdminNotifications()}
            loading={fetchingAdminNotifications}
            desktopOnly
          />
        </div>

        <AdminNotificationsFilters
          open={filtersOpen}
          resultsCount={adminNotificationsInfo?.total}
          usersOptions={usersOptions}
          loadingUsers={loadingUsers}
        />

        <DataTable
          data={adminNotificationsData}
          loading={fetchingAdminNotifications}
          paginationInfo={adminNotificationsInfo}
          minWidth={1000}
          getRowKey={(row) => row.id}
          columns={columns}
          emptyMessage="Nenhuma notificação encontrada"
          onRowClick={(row) => setDetailId(row.notification.id)}
        />

        <NotificationDetailSheet
          notificationId={detailId}
          userNameById={userNameById}
          onClose={() => setDetailId(undefined)}
        />

        <ModalSendNotification
          open={sendOpen}
          usersOptions={usersOptions}
          loadingUsers={loadingUsers}
          onClose={() => setSendOpen(false)}
          onSent={() => getAdminNotifications()}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { AdminNotificationsList }
