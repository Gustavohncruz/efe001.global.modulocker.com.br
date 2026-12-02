import { FiltersProvider } from '@/contexts/filters-context'
import { DashboardList } from './list'

const CondoDashboard = () => {
  return (
    <FiltersProvider>
      <DashboardList />
    </FiltersProvider>
  )
}

export default CondoDashboard
