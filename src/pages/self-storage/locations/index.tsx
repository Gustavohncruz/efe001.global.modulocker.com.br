import { FiltersProvider } from '@/contexts/filters-context'
import { LocationsList } from './list'

const GuardaVolumesLocations = () => {
  return (
    <FiltersProvider>
      <LocationsList />
    </FiltersProvider>
  )
}

export default GuardaVolumesLocations
