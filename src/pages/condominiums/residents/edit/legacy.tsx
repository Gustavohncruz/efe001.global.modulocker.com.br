import type { ContentHeader } from '@/types/common'
import { LegacyResidentEditView } from './legacy-resident-edit-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const LIST_PATH = '/condominiums/residents'

const buildHeader = (goBack: string): ContentHeader =>
  childHeader(commonHeaders.condominiums.residents, {
    title: 'Editar Destinatário',
    goBack
  })

const CondoLegacyResidentEdit = () => {
  const listPath = useOriginPath(LIST_PATH)

  return (
    <LegacyResidentEditView
      buildHeader={() => buildHeader(listPath)}
      listPath={listPath}
    />
  )
}

export default CondoLegacyResidentEdit
