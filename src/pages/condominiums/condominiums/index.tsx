import { FiltersProvider } from '@/contexts/filters-context'
import { CondominiumsList } from './list'

const CondoCondominiums = () => {
  return (
    <FiltersProvider defaultFilters={{ 'state[eq]': '0' }}>
      <CondominiumsList />
    </FiltersProvider>
  )
}

export default CondoCondominiums
