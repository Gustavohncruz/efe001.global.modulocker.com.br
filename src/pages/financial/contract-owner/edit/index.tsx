import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { Spinner } from '@/components/common'
import { formatPhone } from '@/utils'
import { FormContractOwner } from '../components'
import {
  useContractOwnerMutations,
  useGetContractOwnerByIdService
} from '../services'
import type { IContractOwnerPayload } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const header = childHeader(commonHeaders.financial.contractOwner, {
  title: 'Editar Locatária',
  goBack: '/financial/contract-owner'
})

const FinancialEditContractOwner = () => {
  const { contractOwnerId } = useParams<{ contractOwnerId: string }>()
  const navigate = useNavigate()

  const listPath = useOriginPath('/financial/contract-owner')

  const { contractOwner, loadingContractOwner } =
    useGetContractOwnerByIdService(contractOwnerId)

  const { putContractOwner, loadingMutation } = useContractOwnerMutations()

  const initialValues = useMemo<IContractOwnerPayload>(
    () => ({
      name: contractOwner?.name ?? '',
      cpfCnpj: contractOwner?.cpfCnpj ?? '',
      email: contractOwner?.email ?? '',
      phone: formatPhone(contractOwner?.phone ?? ''),
      rua: contractOwner?.rua ?? '',
      numero: contractOwner?.numero ?? '',
      complemento: contractOwner?.complemento ?? '',
      bairro: contractOwner?.bairro ?? '',
      cidade: contractOwner?.cidade ?? '',
      uf: contractOwner?.uf ?? '',
      cep: contractOwner?.cep ?? '',
      pais: contractOwner?.pais ?? ''
    }),
    [contractOwner]
  )

  const formSubmit = (values: IContractOwnerPayload) => {
    toast
      .promise(putContractOwner({ id: contractOwnerId, ...values }), {
        loading: 'Salvando...',
        success: 'Locatária editada com sucesso!',
        error: 'Não foi possível editar a locatária.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <Spinner active={loadingContractOwner} />
      <PageContent>
        <FormContractOwner
          initialValues={initialValues}
          loading={loadingMutation}
          formSubmit={formSubmit}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default FinancialEditContractOwner
