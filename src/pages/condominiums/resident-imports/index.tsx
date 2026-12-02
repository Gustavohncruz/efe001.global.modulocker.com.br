import { FiltersProvider } from '@/contexts/filters-context'
import { ResidentImportsList } from './list'

const ResidentImports = () => (
  <FiltersProvider>
    <ResidentImportsList />
  </FiltersProvider>
)

export default ResidentImports
