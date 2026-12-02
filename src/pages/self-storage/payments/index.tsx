import { FiltersProvider } from '@/contexts/filters-context'
import { PaymentsList } from './list'

const GuardaVolumesPayments = () => {
  return (
    <FiltersProvider>
      <PaymentsList />
    </FiltersProvider>
  )
}

export default GuardaVolumesPayments
