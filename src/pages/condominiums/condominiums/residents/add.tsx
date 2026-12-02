import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { ResidentAddView } from '../../residents/add/resident-add-view'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const CondoScopedResidentAdd = () => {
  const { condominiumId = '' } = useParams<{ condominiumId: string }>()

  const listPath = useOriginPath(
    `/condominiums/condominiums/residents/${condominiumId}`
  )

  const { condoName, condoEnrollMode, loadingCondo } =
    useServicesCondoContext(condominiumId)

  const blockedReason =
    condoEnrollMode === 'invite'
      ? 'Este condomínio cadastra moradores por convite. Use o "+ Convidar" na lista de destinatários.'
      : condoEnrollMode === 'legacy'
        ? 'Condomínio da plataforma legada: o cadastro é feito pelos complementos do legado.'
        : undefined

  const condoOptions = useMemo(
    () => [{ value: condominiumId, label: condoName }],
    [condominiumId, condoName]
  )

  const header = childHeader(commonHeaders.condominiums.residents, {
    title: 'Adicionar Destinatário',
    goBack: listPath,
    crumb: condoName || 'Destinatários',
    extraCrumbs: ['Adicionar']
  })

  return (
    <ResidentAddView
      header={header}
      listPath={listPath}
      condoOptions={condoOptions}
      loadingCondos={loadingCondo}
      condoId={condominiumId}
      blockedReason={blockedReason}
    />
  )
}

export default CondoScopedResidentAdd
