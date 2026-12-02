import { FiltersProvider } from '@/contexts/filters-context'
import { NotificationsList } from './list'

const NotificationsPage = () => (
  <FiltersProvider>
    <NotificationsList />
  </FiltersProvider>
)

export default NotificationsPage
