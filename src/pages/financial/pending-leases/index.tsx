import { FiltersProvider } from '@/contexts/filters-context'
import { PendingLeasesList } from './list'

const FinancialPendingLeases = () => {
  return (
    <FiltersProvider>
      <PendingLeasesList />
    </FiltersProvider>
  )
}

export default FinancialPendingLeases
