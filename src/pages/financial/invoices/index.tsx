import { FiltersProvider } from '@/contexts/filters-context'
import { InvoicesList } from './list'

const FinancialInvoices = () => {
  return (
    <FiltersProvider>
      <InvoicesList />
    </FiltersProvider>
  )
}

export default FinancialInvoices
