import { FiltersProvider } from '@/contexts/filters-context'
import { BatchUpdateList } from './list'

const ManufacturingBatchUpdate = () => {
  return (
    <FiltersProvider>
      <BatchUpdateList />
    </FiltersProvider>
  )
}

export default ManufacturingBatchUpdate
