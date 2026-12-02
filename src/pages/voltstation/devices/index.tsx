import { FiltersProvider } from '@/contexts/filters-context'
import { DevicesList } from './list'

const VoltstationDevices = () => {
  return (
    <FiltersProvider>
      <DevicesList />
    </FiltersProvider>
  )
}

export default VoltstationDevices
