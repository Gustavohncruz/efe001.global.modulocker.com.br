import { useParams } from 'react-router-dom'
import { FiltersProvider } from '@/contexts/filters-context'
import { DashboardList } from './list'

const LegacyDashboard = () => {
  const { condoId } = useParams<{ condoId: string }>()

  return (
    <FiltersProvider>
      <DashboardList key={condoId} />
    </FiltersProvider>
  )
}

export default LegacyDashboard
