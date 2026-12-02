import { FiltersProvider } from '@/contexts/filters-context'
import { BatchList } from './list'

const ManufacturingBatch = () => {
  return (
    <FiltersProvider>
      <BatchList />
    </FiltersProvider>
  )
}

export default ManufacturingBatch
