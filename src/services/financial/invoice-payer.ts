import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IInvoicePayerPayload,
  IInvoicePayerResponse
} from '@/pages/financial/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetInvoicePayer = (
  params?: (Pagination & { search?: string }) | Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: 'invoice-payer', params },
    undefined,
    options
  )

  return {
    data: data as { data: IInvoicePayerResponse[]; info: PaginationInfo },
    ...rest
  }
}

export const usePostInvoicePayer = () => {
  const { mutate, ...rest } = useMutate('/invoice-payer', 'POST')

  const postInvoicePayer = async (data: IInvoicePayerPayload) =>
    await mutate({ data })

  return { mutate: postInvoicePayer, ...rest }
}

export const usePutInvoicePayer = () => {
  const { mutate, ...rest } = useMutate('/invoice-payer', 'PUT')

  const putInvoicePayer = async (data: IInvoicePayerPayload) =>
    await mutate({ data })

  return { mutate: putInvoicePayer, ...rest }
}
