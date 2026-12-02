/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetPendingLeases } from '@/services/financial'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetPendingLeasesService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: pendingLeases, info: pendingLeasesInfo } = {} as any,
    mutate: getPendingLeases,
    isLoading,
    isValidating
  } = useGetPendingLeases(params, options)

  return {
    pendingLeases,
    pendingLeasesInfo,
    getPendingLeases,
    loadingPendingLeases: isLoading,
    refreshingPendingLeases: isValidating
  }
}
