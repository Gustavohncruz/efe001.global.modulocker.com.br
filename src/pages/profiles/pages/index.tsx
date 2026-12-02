import { FiltersProvider } from '@/contexts/filters-context'
import { PagesList } from './list'

const ProfilesPages = () => {
  return (
    <FiltersProvider>
      <PagesList />
    </FiltersProvider>
  )
}

export default ProfilesPages
