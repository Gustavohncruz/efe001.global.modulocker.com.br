import { useParams } from 'react-router-dom'
import type { ContentHeader } from '@/types/common'
import { LegacyResidentEditView } from '../../residents/edit/legacy-resident-edit-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const CondoScopedLegacyResidentEdit = () => {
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

  return (
    <LegacyResidentEditView buildHeader={buildHeader} listPath={listPath} />
  )
}

export default CondoScopedLegacyResidentEdit
