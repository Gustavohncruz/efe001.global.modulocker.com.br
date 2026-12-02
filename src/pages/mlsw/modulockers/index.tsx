import { FiltersProvider } from '@/contexts/filters-context'
import { MlswModulockersList } from './list'

const MlswModulockers = () => {
  return (
    <FiltersProvider>
      <MlswModulockersList />
    </FiltersProvider>
  )
}

export default MlswModulockers
