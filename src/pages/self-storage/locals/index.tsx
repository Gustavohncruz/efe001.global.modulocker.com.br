import { FiltersProvider } from '@/contexts/filters-context'
import { LocalsList } from './list'

const GuardaVolumesLocals = () => {
  return (
    <FiltersProvider>
      <LocalsList />
    </FiltersProvider>
  )
}

export default GuardaVolumesLocals
