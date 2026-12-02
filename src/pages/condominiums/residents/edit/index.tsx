import type { ContentHeader } from '@/types/common'
import { ResidentEditView } from './resident-edit-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

// Contexto "Destinatários" (menu global): volta para a lista global.
const LIST_PATH = '/condominiums/residents'

const buildResidentHeader = (goBack: string): ContentHeader =>
  childHeader(commonHeaders.condominiums.residents, {
    title: 'Editar Destinatário',
    goBack
  })

const CondoResidentEdit = () => {
  const listPath = useOriginPath(LIST_PATH)

  return (
    <ResidentEditView
      buildHeader={() => buildResidentHeader(listPath)}
      listPath={listPath}
    />
  )
}

export default CondoResidentEdit
