import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { FormContractOwner } from '../components'
import { useContractOwnerMutations } from '../services'
import type { IContractOwnerPayload } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const header = childHeader(commonHeaders.financial.contractOwner, {
  title: 'Incluir Locatária',
  goBack: '/financial/contract-owner'
})

const initialValues: IContractOwnerPayload = {
  name: '',
  cpfCnpj: '',
  email: '',
  phone: '',
  rua: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
  cep: '',
  pais: ''
}

const FinancialAddContractOwner = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/financial/contract-owner')
  const { postContractOwner, loadingMutation } = useContractOwnerMutations()

  const formSubmit = (values: IContractOwnerPayload) => {
    toast
      .promise(postContractOwner(values), {
        loading: 'Salvando...',
        success: 'Locatária incluída com sucesso!',
        error: 'Não foi possível incluir a locatária.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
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

export default FinancialAddContractOwner
