import { FiltersProvider } from '@/contexts/filters-context'
import { ModemsList } from './list'
import { MODEM_SITE_FILTER_KEY } from '@/services/network-devices'

const Modems = () => {
  return (
    <FiltersProvider preservedFilterKeys={[MODEM_SITE_FILTER_KEY]}>
      <ModemsList />
    </FiltersProvider>
  )
}

export default Modems
