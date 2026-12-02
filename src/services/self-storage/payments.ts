import { useGet } from '@/hooks/useHttpRequest'
import { useLoginStore } from '@/store'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'
import type { IPaymentResponse } from '@/pages/self-storage/payments/types'

/** Listagem de pagamentos (`/payment/checkout/{accountType}`). */
export const useGetPayments = (
  params?: Pagination & { search?: string },
  options?: CustomSWRConfiguration
) => {
  const accountType = useLoginStore().currentAccount?.type

  const { data, ...rest } = useGet(
    {
      url: `/payment/checkout/${accountType}`,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IPaymentResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}
