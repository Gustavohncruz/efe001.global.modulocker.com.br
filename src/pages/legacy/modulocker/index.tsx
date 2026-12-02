import { FiltersProvider } from '@/contexts/filters-context'
import { ModulockerList } from './list'

const LegacyModulocker = () => {
  return (
    <FiltersProvider>
      <ModulockerList />
    </FiltersProvider>
  )
}

export default LegacyModulocker
