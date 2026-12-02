import { FiltersProvider } from '@/contexts/filters-context'
import { SupportList } from '../list'
import { supportVariants } from '../variants'

const SupportSelfStorage = () => {
  return (
    <FiltersProvider>
      <SupportList variant={supportVariants.selfStorage} />
    </FiltersProvider>
  )
}

export default SupportSelfStorage
