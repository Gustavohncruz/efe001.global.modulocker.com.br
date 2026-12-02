import { FiltersProvider } from '@/contexts/filters-context'
import { RESIDENT_DEFAULT_FILTERS, RESIDENT_DEFAULT_ORDER } from './components'
import type { ContentHeader } from '@/types/common'
import { ResidentsList } from './list'
import { commonHeaders } from '@/helpers/headers'

// Contexto "Destinatários" (menu global): lista todos os destinatários, sem
// escopo de condomínio e sem botão voltar.
const header: ContentHeader = commonHeaders.condominiums.residents

const Residents = () => {
  return (
    <FiltersProvider
      defaultFilters={{ ...RESIDENT_DEFAULT_FILTERS, ...RESIDENT_DEFAULT_ORDER }}
    >
      <ResidentsList buildHeader={() => header} />
    </FiltersProvider>
  )
}

export default Residents
