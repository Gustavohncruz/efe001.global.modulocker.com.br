import { FiltersProvider } from '@/contexts/filters-context'
import { AdminsList } from './list'

const GuardaVolumesAdmins = () => {
  return (
    <FiltersProvider>
      <AdminsList />
    </FiltersProvider>
  )
}

export default GuardaVolumesAdmins
