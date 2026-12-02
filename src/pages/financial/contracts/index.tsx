import { FiltersProvider } from '@/contexts/filters-context'
import { ContractsList } from './list'

const FinancialContracts = () => {
  return (
    <FiltersProvider>
      <ContractsList />
    </FiltersProvider>
  )
}

export default FinancialContracts
