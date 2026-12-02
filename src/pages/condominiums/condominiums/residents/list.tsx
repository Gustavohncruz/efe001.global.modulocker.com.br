import { useParams } from 'react-router-dom'
import { FiltersProvider } from '@/contexts/filters-context'
import { RESIDENT_DEFAULT_FILTERS, RESIDENT_DEFAULT_ORDER } from '../../residents/components'
import type { ContentHeader } from '@/types/common'
import { ResidentsList } from '../../residents/list'
import { commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const CONDO_LIST_PATH = '/condominiums/condominiums'

// Contexto "Condomínio": lista escopada por :condominiumId, breadcrumb com o
// nome do condomínio e voltar para a listagem de condomínios.
const CondoResidentsList = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const condoListPath = useOriginPath(CONDO_LIST_PATH)

  const buildHeader = (condoName: string): ContentHeader => ({
    ...commonHeaders.condominiums.residents,
    breadcrumbs: ['Condomínios', condoName || 'Destinatários'],
    goBack: condoListPath
  })

  return (
    <FiltersProvider
      defaultFilters={{ ...RESIDENT_DEFAULT_FILTERS, ...RESIDENT_DEFAULT_ORDER }}
    >
      <ResidentsList
        buildHeader={buildHeader}
        editPath={(id) =>
          `/condominiums/condominiums/residents/${condominiumId}/edit/${id}`
        }
        legacyEditPath={(id) =>
          `/condominiums/condominiums/residents/${condominiumId}/legacy-edit/${id}`
        }
      />
    </FiltersProvider>
  )
}

export default CondoResidentsList
