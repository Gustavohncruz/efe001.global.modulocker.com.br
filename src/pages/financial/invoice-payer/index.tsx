import { FiltersProvider } from '@/contexts/filters-context'
import { InvoicePayersList } from './list'

const FinancialInvoicePayers = () => {
  return (
    <FiltersProvider>
      <InvoicePayersList />
    </FiltersProvider>
  )
}

export default FinancialInvoicePayers
