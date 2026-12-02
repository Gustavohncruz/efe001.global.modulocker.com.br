import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IInvoiceCancelPayload,
  IInvoiceResponse
} from '@/pages/financial/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

/** Baixa um blob como arquivo nomeado (best-effort). */
const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

export const useGetInvoices = (
  params?: (Pagination & { search?: string }) | Record<string, unknown>,
  options?: CustomSWRConfiguration,
  contractId?: string
) => {
  const { data, ...rest } = useGet(
    {
      url: 'invoice',
      params: contractId ? { ...params, 'contractId[eq]': contractId } : params
    },
    undefined,
    options
  )

  return {
    data: data as { data: IInvoiceResponse[]; info: PaginationInfo },
    ...rest
  }
}

export const useDelInvoice = () => {
  const { mutate, ...rest } = useMutate('/invoice', 'DELETE')

  const delInvoice = async ({ id, justification }: IInvoiceCancelPayload) =>
    await mutate({ url: `/invoice/${id}`, data: { justification } })

  return { mutate: delInvoice, ...rest }
}

export const usePostResendInvoice = () => {
  const { mutate, ...rest } = useMutate('/invoice/resend-notification', 'POST')

  const resendInvoice = async (invoiceId: string) =>
    await mutate({ url: `/invoice/resend-notification/${invoiceId}` })

  return { mutate: resendInvoice, ...rest }
}

export const useGetDownloadInvoiceReceipt = () => {
  const { mutate, ...rest } = useMutate('/invoice', 'GET')

  const getDownloadInvoiceReceipt = async (
    invoiceId: string,
    filename = `fatura-${invoiceId}.pdf`
  ) => {
    const blob = (await mutate({
      url: `/invoice/${invoiceId}/receipt`,
      responseType: 'blob'
    })) as Blob | undefined

    if (blob) {
      downloadBlob(new Blob([blob], { type: 'application/pdf' }), filename)
    }
  }

  return { mutate: getDownloadInvoiceReceipt, ...rest }
}
