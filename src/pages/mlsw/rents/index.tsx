import { FiltersProvider } from '@/contexts/filters-context'
import { MlswRentsList } from './list'

const MlswRents = () => {
  return (
    <FiltersProvider>
      <MlswRentsList />
    </FiltersProvider>
  )
}

export default MlswRents
