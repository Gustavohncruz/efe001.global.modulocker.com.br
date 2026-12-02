import { useGet } from '@/hooks/useHttpRequest'
import type { CustomSWRConfiguration } from '@/types/common'
import type { IGetBillingResponse } from '@/pages/self-storage/billing/types'

export const useGetBilling = (
  params: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/billing', params },
    undefined,
    options
  )
  return { data: data as IGetBillingResponse, ...rest }
}
