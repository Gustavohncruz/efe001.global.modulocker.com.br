import { FiltersProvider } from '@/contexts/filters-context'
import { ModulesList } from './list'

const TemplateModules = () => {
  return (
    <FiltersProvider>
      <ModulesList />
    </FiltersProvider>
  )
}

export default TemplateModules
