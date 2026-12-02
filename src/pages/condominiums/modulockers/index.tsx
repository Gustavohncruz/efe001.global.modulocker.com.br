import { FiltersProvider } from '@/contexts/filters-context'
import { ModulockersList } from './list'

const CondoModulockers = () => {
  return (
    <FiltersProvider
      defaultFilters={{ 'state[eq]': '0' }}
      preservedFilterKeys={['state[eq]']}
    >
      <ModulockersList />
    </FiltersProvider>
  )
}

export default CondoModulockers
