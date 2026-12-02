import { FiltersProvider } from '@/contexts/filters-context'
import { OperationsList } from './list'

const GuardaVolumesOperations = () => {
  return (
    <FiltersProvider>
      <OperationsList />
    </FiltersProvider>
  )
}

export default GuardaVolumesOperations
