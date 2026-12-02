import { FiltersProvider } from '@/contexts/filters-context'
import { BillingList } from './list'

const GuardaVolumesBilling = () => {
  return (
    <FiltersProvider>
      <BillingList />
    </FiltersProvider>
  )
}

export default GuardaVolumesBilling
