import { FiltersProvider } from '@/contexts/filters-context'
import { FirmwaresList } from './list'

const ManufacturingFirmwares = () => {
  return (
    <FiltersProvider>
      <FirmwaresList />
    </FiltersProvider>
  )
}

export default ManufacturingFirmwares
