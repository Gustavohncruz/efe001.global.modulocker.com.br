import { FiltersProvider } from '@/contexts/filters-context'
import { OwnersList } from './list'

const GuardaVolumesOwners = () => {
  return (
    <FiltersProvider>
      <OwnersList />
    </FiltersProvider>
  )
}

export default GuardaVolumesOwners
