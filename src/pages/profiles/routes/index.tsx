import { FiltersProvider } from '@/contexts/filters-context'
import { RoutesList } from './list'

const ProfilesRoutes = () => {
  return (
    <FiltersProvider>
      <RoutesList />
    </FiltersProvider>
  )
}

export default ProfilesRoutes
