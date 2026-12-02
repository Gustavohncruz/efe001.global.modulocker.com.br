import { FiltersProvider } from '@/contexts/filters-context'
import { ProfilesList } from './list'

const ProfilesProfiles = () => (
  <FiltersProvider>
    <ProfilesList />
  </FiltersProvider>
)

export default ProfilesProfiles
