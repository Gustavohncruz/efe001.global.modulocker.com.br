/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetPayments } from '@/services/self-storage'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetPaymentsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: paymentsData, info: paymentsInfo } = {} as any,
    mutate: refetchPayments,
    isLoading,
    isValidating
  } = useGetPayments(params, options)

  return {
    paymentsData,
    paymentsInfo,
    refetchPayments,
    loadingPayments: isLoading,
    refreshingPayments: isValidating
  }
}
