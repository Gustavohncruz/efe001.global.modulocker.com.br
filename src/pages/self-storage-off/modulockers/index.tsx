import { FiltersProvider } from '@/contexts/filters-context'
import { ModulockersList } from './list'

const SelfStorageOffModulockers = () => {
  return (
    <FiltersProvider>
      <ModulockersList />
    </FiltersProvider>
  )
}

export default SelfStorageOffModulockers
