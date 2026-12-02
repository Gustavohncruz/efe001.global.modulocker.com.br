import { FiltersProvider } from '@/contexts/filters-context'
import { ContractOwnersList } from './list'

const FinancialContractOwners = () => {
  return (
    <FiltersProvider>
      <ContractOwnersList />
    </FiltersProvider>
  )
}

export default FinancialContractOwners
