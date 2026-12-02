import { FiltersProvider } from '@/contexts/filters-context'
import { SitesList } from './list'

const SitesDashboard = () => {
  return (
    <FiltersProvider>
      <SitesList />
    </FiltersProvider>
  )
}

export default SitesDashboard
