/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetLogsModulockerService } from '@/services/logs'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetLogsModulocker = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: modulockerData, info: modulockerInfo } = {} as any,
    mutate: getLogsModulocker,
    isLoading,
    isValidating
  } = useGetLogsModulockerService(params, options)

  return {
    modulockerData,
    modulockerInfo,
    getLogsModulocker,
    isLoading,
    isValidating
  }
}
