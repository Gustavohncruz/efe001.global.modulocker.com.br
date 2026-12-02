import { useParams } from 'react-router-dom'
import type { ContentHeader } from '@/types/common'
import { ResidentEditView } from '../../residents/edit/resident-edit-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

// Contexto "Condomínio": edição escopada por :condominiumId. Volta para a
// listagem de destinatários daquele condomínio.
const CondoScopedResidentEdit = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()

  const listPath = useOriginPath(
    `/condominiums/condominiums/residents/${condominiumId}`
  )

  const buildHeader = (condoName: string): ContentHeader =>
    childHeader(commonHeaders.condominiums.residents, {
      title: 'Editar Destinatário',
      goBack: listPath,
      crumb: condoName || 'Destinatários',
      extraCrumbs: ['Editar']
    })

  return <ResidentEditView buildHeader={buildHeader} listPath={listPath} />
}

export default CondoScopedResidentEdit
