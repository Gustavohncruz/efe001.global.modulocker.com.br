import { FiltersProvider } from '@/contexts/filters-context'
import { AssetsList } from './list'

const NetworkDevicesAssets = () => (
  <FiltersProvider>
    <AssetsList />
  </FiltersProvider>
)

export default NetworkDevicesAssets
