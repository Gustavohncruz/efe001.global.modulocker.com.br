/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetGvLocations } from '@/services/self-storage'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetLocationsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: locationsData, info: locationsInfo } = {} as any,
    mutate: refetchLocations,
    isLoading,
    isValidating,
  } = useGetGvLocations(params, options)

  return {
    locationsData,
    locationsInfo,
    refetchLocations,
    loadingLocations: isLoading,
    refreshingLocations: isValidating,
  }
}
