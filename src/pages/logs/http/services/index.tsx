/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGetLogsHttpService } from '@/services/logs'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetLogsHttp = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: httpData, info: httpInfo } = {} as any,
    mutate: getLogsHttp,
    isLoading,
    isValidating
  } = useGetLogsHttpService(params, options)

  return {
    httpData,
    httpInfo,
    getLogsHttp,
    isLoading,
    isValidating
  }
}
