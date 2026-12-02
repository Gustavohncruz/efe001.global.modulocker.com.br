import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ICondominiumInitialValues } from '../../types'
import { useCondominiumsForm } from '../services'
import { CondoModulockers, FormCondominium } from '../components'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { unmaskCNPJ } from '@/utils'
import { useLoginStore } from '@/store'

const LIST_PATH = '/condominiums/condominiums'

/**
 * Cadastros antigos podem ter perdido os zeros à esquerda; o padding só vale
 * para o CNPJ numérico — o alfanumérico é gravado com os 14 caracteres.
 */
const normalizeStoredCnpj = (cnpj: string) => {
  const clean = unmaskCNPJ(cnpj)
  return /^\d+$/.test(clean) ? clean.padStart(14, '0') : clean
}

const condominiumsEditHeader = (goBack: string, condoName: string) =>
  childHeader(commonHeaders.condominiums.condominiums, {
    title: 'Editar Condomínio',
    goBack,
    crumb: condoName || 'Condomínio'
  })

const CondominiumsEdit = () => {
  const { condominiumId, state } = useParams<{
    condominiumId: string
    state?: string
  }>()
  const navigate = useNavigate()
  const listPath = useOriginPath(LIST_PATH)

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const { condo, condoName, condoPlatform, loadingCondo } = useServicesCondoContext(
    condominiumId,
    state,
    { revalidateOnFocus: false }
  )
  const { putCondominiums, loadingForm } = useCondominiumsForm()

  const initialValues = useMemo<ICondominiumInitialValues>(
    () => ({
      name: condo?.name ?? '',
      cnpj: condo?.cnpj ? normalizeStoredCnpj(condo.cnpj) : '',
      description: condo?.description ?? '',
      cep: condo?.cep ?? '',
      rua: condo?.rua ?? '',
      numero: condo?.numero ?? '',
      complemento: condo?.complemento ?? '',
      bairro: condo?.bairro ?? '',
      cidade: condo?.cidade ?? '',
      uf: condo?.uf ?? '',
      pais: condo?.pais ?? 'Brasil',
      deliveryPassword: condo?.useDeliveryPsw ?? false,
      autoRenewExpiredDeliveries: condo?.autoRenewExpiredDeliveries ?? false,
      validityMinutes: condo?.validityMinutes || 720
    }),
    [condo]
  )

  const handleSubmit = (values: ICondominiumInitialValues) => {
    if (!condo) return

    toast
      .promise(putCondominiums(condo, values), {
        loading: 'Salvando...',
        success: 'Condomínio atualizado com sucesso!',
        error: 'Falha ao atualizar condomínio.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={condominiumsEditHeader(listPath, condoName)}>
      <PageContent>
        <FormCondominium
          initialValues={initialValues}
          onSubmit={handleSubmit}
          loading={loadingCondo || loadingForm}
        />
        {isBackoffice && condo && condoPlatform && (
          <CondoModulockers condoId={condo.id} platform={condoPlatform} />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default CondominiumsEdit
