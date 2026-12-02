import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { Spinner } from '@/components/common'
import { formatPhone } from '@/utils'
import { FormInvoicePayer } from '../components'
import {
  useGetInvoicePayerByIdService,
  useInvoicePayerMutations
} from '../services'
import type { IInvoicePayerPayload } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const header = childHeader(commonHeaders.financial.invoicePayer, {
  title: 'Editar Responsável Financeiro',
  goBack: '/financial/invoice-payer'
})

const FinancialEditInvoicePayer = () => {
  const { invoicePayerId } = useParams<{ invoicePayerId: string }>()
  const navigate = useNavigate()

  const listPath = useOriginPath('/financial/invoice-payer')

  const { invoicePayer, loadingInvoicePayer } =
    useGetInvoicePayerByIdService(invoicePayerId)

  const { putInvoicePayer, loadingMutation } = useInvoicePayerMutations()

  const initialValues = useMemo<IInvoicePayerPayload>(
    () => ({
      id: invoicePayer?.id ?? '',
      contractOwnerId: invoicePayer?.contractOwner?.id ?? '',
      name: invoicePayer?.name ?? '',
      cpfCnpj: invoicePayer?.cpfCnpj ?? '',
      email: invoicePayer?.email ?? '',
      phone: formatPhone(invoicePayer?.phone ?? '')
    }),
    [invoicePayer]
  )

  const formSubmit = (values: IInvoicePayerPayload) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { contractOwnerId, ...data } = values
    toast
      .promise(putInvoicePayer({ id: invoicePayerId, ...data }), {
        loading: 'Salvando...',
        success: 'Responsável financeiro editado com sucesso!',
        error: 'Não foi possível editar o responsável financeiro.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <Spinner active={loadingInvoicePayer} />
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

export default FinancialEditInvoicePayer
