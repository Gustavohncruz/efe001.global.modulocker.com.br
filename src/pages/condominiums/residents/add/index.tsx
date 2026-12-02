import type { ContentHeader } from '@/types/common'
import { useServicesCondoSelectOptions } from '../../helpers/condo-options'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import type { ResidentEnrollMode } from '../../helpers'
import { ResidentAddView } from './resident-add-view'

const LIST_PATH = '/condominiums/residents'

const DIRECT_ENROLL: ResidentEnrollMode[] = ['direct']

const header: ContentHeader = childHeader(commonHeaders.condominiums.residents, {
  title: 'Adicionar Destinatário',
  goBack: LIST_PATH
})

const CondoResidentAdd = () => {
  const listPath = useOriginPath(LIST_PATH)

  const { condoOptions, loadingCondos } = useServicesCondoSelectOptions(
    undefined,
    undefined,
    DIRECT_ENROLL
  )

  return (
    <ResidentAddView
      header={header}
      listPath={listPath}
      condoOptions={condoOptions}
      loadingCondos={loadingCondos}
    />
  )
}

export default CondoResidentAdd
