import { FiltersProvider } from '@/contexts/filters-context'
import { PlatformMigrationsList } from './list'

const MigrationsPlatform = () => {
  return (
    <FiltersProvider defaultFilters={{ 'order[desc]': 'createdAt' }}>
      <PlatformMigrationsList />
    </FiltersProvider>
  )
}

export default MigrationsPlatform
