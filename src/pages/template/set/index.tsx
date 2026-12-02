import { FiltersProvider } from '@/contexts/filters-context'
import { SetList } from './list'

const TemplateSet = () => {
  return (
    <FiltersProvider>
      <SetList />
    </FiltersProvider>
  )
}

export default TemplateSet
