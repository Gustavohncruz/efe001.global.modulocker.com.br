/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useExportBrokerConnectionLog,
  useGetBrokerConnectionLog,
  useGetModulockerList,
} from '@/services/index'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetBrokerConnectionLog = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: connectionLog, info: connectionLogInfo } = {} as any,
    mutate: getConnectionLog,
    isLoading,
    isValidating,
  } = useGetBrokerConnectionLog(params, options)

  return {
    connectionLog,
    connectionLogInfo,
    getConnectionLog,
    loadingConnectionLog: isLoading,
    refreshingConnectionLog: isValidating,
  }
}

export const useServicesExportBrokerConnectionLog = () => {
  const { mutate: exportConnectionLog, isLoading: loadingExport } =
    useExportBrokerConnectionLog()

  return { exportConnectionLog, loadingExport }
}

export const useServicesGetModulockerList = () => {
  const {
    data: { data: modulockerList } = {} as any,
    isLoading,
    isValidating,
  } = useGetModulockerList()

  return {
    modulockerList,
    loadingModulockerList: isLoading || isValidating,
  }
}
