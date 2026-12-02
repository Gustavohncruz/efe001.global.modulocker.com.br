import { FiltersProvider } from '@/contexts/filters-context'
import { OwnersList } from './list'

const VoltstationOwners = () => {
  return (
    <FiltersProvider>
      <OwnersList />
    </FiltersProvider>
  )
}

export default VoltstationOwners
