import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ICondominiumInitialValues } from '../../types'
import { useCondominiumsForm } from '../services'
import { FormCondominium } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const LIST_PATH = '/condominiums/condominiums'

const condominiumsAddHeader = childHeader(commonHeaders.condominiums.condominiums, {
  title: 'Incluir Condomínio',
  goBack: LIST_PATH,
  crumb: 'Condomínio'
})

const initialValues: ICondominiumInitialValues = {
  name: '',
  cnpj: '',
  description: '',
  cep: '',
  rua: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
  pais: 'Brasil',
  deliveryPassword: false,
  autoRenewExpiredDeliveries: false,
  validityMinutes: 720
}

const CondominiumsAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath(LIST_PATH)
  const { postCondominiums, loadingForm } = useCondominiumsForm()

  const handleSubmit = (values: ICondominiumInitialValues) => {
    toast
      .promise(postCondominiums(values), {
        loading: 'Salvando...',
        success: 'Condomínio incluído com sucesso!',
        error: 'Falha ao incluir condomínio.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={condominiumsAddHeader}>
      <PageContent>
        <FormCondominium
          initialValues={initialValues}
          onSubmit={handleSubmit}
          loading={loadingForm}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default CondominiumsAdd
