import { FiltersProvider } from '@/contexts/filters-context'
import { ResourcesList } from './list'

const ProfilesResources = () => (
  <FiltersProvider>
    <ResourcesList />
  </FiltersProvider>
)

export default ProfilesResources
