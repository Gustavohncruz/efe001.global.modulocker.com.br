import { FiltersProvider } from '@/contexts/filters-context'
import { ADMIN_NOTIFICATIONS_STATUS_KEY } from '@/helpers/platform-notifications'
import { AdminNotificationsList } from './list'

const EnvironmentNotificationsPage = () => (
  <FiltersProvider
    defaultFilters={{ [ADMIN_NOTIFICATIONS_STATUS_KEY]: 'pending' }}
    preservedFilterKeys={[ADMIN_NOTIFICATIONS_STATUS_KEY]}
  >
    <AdminNotificationsList />
  </FiltersProvider>
)

export default EnvironmentNotificationsPage
