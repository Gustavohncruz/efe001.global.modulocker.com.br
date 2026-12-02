import { FiltersProvider } from '@/contexts/filters-context'
import { TransactionsList } from './list'

const Transactions = () => {
  return (
    <FiltersProvider>
      <TransactionsList />
    </FiltersProvider>
  )
}

export default Transactions
