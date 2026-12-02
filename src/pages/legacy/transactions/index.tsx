import { FiltersProvider } from '@/contexts/filters-context'
import { LegacyTransactionsList } from './list'

const LegacyTransactions = () => {
  return (
    <FiltersProvider>
      <LegacyTransactionsList />
    </FiltersProvider>
  )
}

export default LegacyTransactions
