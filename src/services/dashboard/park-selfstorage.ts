import { useGet } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type {
  ParkSelfStorageCheckout,
  ParkSelfStorageCheckoutParams,
  ParkSelfStorageRange
} from '@/pages/dashboard/types'
import type { CustomSWRConfiguration, PaginationInfo } from '@/types/common'

/**
 * @param range intervalo em ISO UTC; o filtro do backend quebra com offset `+`
 * @returns a query no formato `attr[op]=valor` do `/payment/checkout`
 */
const checkoutQuery = (
  status: ParkSelfStorageCheckoutParams['status'],
  range?: ParkSelfStorageRange
) => ({
  'paymentStatus[eq]': status,
  ...(range ? { 'createdAt[bet]': `${range.startDate},${range.endDate}` } : {})
})

export const useGetParkSelfStorageCheckoutsService = (
  { status, limit, order = 'createdAt', range }: ParkSelfStorageCheckoutParams,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/payment/checkout/${accountType}`,
      params: { ...checkoutQuery(status, range), limit, 'order[desc]': order }
    },
    undefined,
    options
  )

  return {
    data: data as
      | { data: ParkSelfStorageCheckout[]; info: PaginationInfo }
      | undefined,
    ...rest
  }
}

/**
 * @returns o `info.total` da listagem com `limit=1`; o `/size` do ews014 devolve o número como status HTTP e quebra com 0
 */
export const useGetParkSelfStorageCheckoutTotalService = (
  status: ParkSelfStorageCheckoutParams['status'],
  range: ParkSelfStorageRange,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGetParkSelfStorageCheckoutsService(
    { status, limit: 1, range },
    options
  )

  return { data: data?.info?.total ?? 0, ...rest }
}
