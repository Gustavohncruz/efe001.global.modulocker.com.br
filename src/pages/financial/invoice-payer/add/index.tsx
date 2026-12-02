import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { FormInvoicePayer } from '../components'
import { useInvoicePayerMutations } from '../services'
import type { IInvoicePayerPayload } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const header = childHeader(commonHeaders.financial.invoicePayer, {
  title: 'Incluir Responsável Financeiro',
  goBack: '/financial/invoice-payer'
})

const initialValues: IInvoicePayerPayload = {
  contractOwnerId: '',
  name: '',
  cpfCnpj: '',
  email: '',
  phone: ''
}

const FinancialAddInvoicePayer = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/financial/invoice-payer')
  const { postInvoicePayer, loadingMutation } = useInvoicePayerMutations()

  const formSubmit = (values: IInvoicePayerPayload) => {
    toast
      .promise(postInvoicePayer(values), {
        loading: 'Salvando...',
        success: 'Responsável financeiro incluído com sucesso!',
        error: 'Não foi possível incluir o responsável financeiro.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <FormInvoicePayer
          initialValues={initialValues}
          loading={loadingMutation}
          formSubmit={formSubmit}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default FinancialAddInvoicePayer
