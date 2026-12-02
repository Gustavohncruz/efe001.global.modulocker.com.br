import { FiltersProvider } from '@/contexts/filters-context'
import { DevicesList } from './list'

const ManufacturingDevices = () => {
  return (
    <FiltersProvider>
      <DevicesList />
    </FiltersProvider>
  )
}

export default ManufacturingDevices
