import { FiltersProvider } from '@/contexts/filters-context'
import { SupportList } from '../list'
import { supportVariants } from '../variants'

const SupportLegacy = () => {
  return (
    <FiltersProvider>
      <SupportList variant={supportVariants.legacy} />
    </FiltersProvider>
  )
}

export default SupportLegacy
