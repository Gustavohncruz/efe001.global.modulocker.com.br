import { FiltersProvider } from '@/contexts/filters-context'
import { MaintenanceList } from './list'

const LegacyMaintenance = () => (
  <FiltersProvider>
    <MaintenanceList />
  </FiltersProvider>
)

export default LegacyMaintenance
