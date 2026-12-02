import { FiltersProvider } from '@/contexts/filters-context'
import { MlswTemplatesList } from './list'

const MlswTemplates = () => (
  <FiltersProvider>
    <MlswTemplatesList />
  </FiltersProvider>
)

export default MlswTemplates
