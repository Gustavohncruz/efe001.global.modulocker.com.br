import { FiltersProvider } from '@/contexts/filters-context'
import { LegacyResidentsList } from './list'

const LegacyResidents = () => {
  return (
    <FiltersProvider>
      <LegacyResidentsList />
    </FiltersProvider>
  )
}

export default LegacyResidents
