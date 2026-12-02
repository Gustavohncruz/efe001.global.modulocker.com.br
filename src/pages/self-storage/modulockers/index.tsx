import { FiltersProvider } from '@/contexts/filters-context'
import { ModulockersList } from './list'

const GuardaVolumesModulockers = () => {
  return (
    <FiltersProvider>
      <ModulockersList />
    </FiltersProvider>
  )
}

export default GuardaVolumesModulockers
