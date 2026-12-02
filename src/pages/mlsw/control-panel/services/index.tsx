import {
  useExecShellService,
  useExecSqlService,
  useGetKnownStatusService,
  useGetMlswRentByDeviceIdService,
  useGetMlswRentDetailService,
  useReadLiveStatusService,
  useResetAndroidService,
  useResetAppService,
  useWriteModulesService
} from '@/services/mlsw'
import type { CustomSWRConfiguration } from '@/types/common'

export const useServicesKnownStatus = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: knownStatus,
    mutate: getKnownStatus,
    isLoading: loadingKnown
  } = useGetKnownStatusService(serialNumber, options)

  const { mutate: readLiveStatus, isLoading: readingLive } =
    useReadLiveStatusService(serialNumber ?? '')

  return {
    knownStatus,
    getKnownStatus,
    loadingKnown,
    readLiveStatus,
    readingLive
  }
}

export const useServicesMlswCommands = (serialNumber: string) => {
  const { mutate: resetApp } = useResetAppService(serialNumber)
  const { mutate: resetAndroid } = useResetAndroidService(serialNumber)
  const { mutate: writeModules } = useWriteModulesService(serialNumber)

  return { resetApp, resetAndroid, writeModules }
}

export const useServicesExecSql = (serialNumber: string) => {
  const { mutate: execSql, isLoading: executingSql } =
    useExecSqlService(serialNumber)

  return { execSql, executingSql }
}

export const useServicesExecShell = (serialNumber: string) => {
  const { mutate: execShell, isLoading: executingShell } =
    useExecShellService(serialNumber)

  return { execShell, executingShell }
}

export const useServicesBoxRent = (deviceId?: string) => {
  const { data: rentRow, isLoading: loadingRow } =
    useGetMlswRentByDeviceIdService(deviceId)

  const { data: rentDetail, isLoading: loadingDetail } =
    useGetMlswRentDetailService(rentRow?.id)

  return { rentDetail, loadingRent: loadingRow || loadingDetail }
}
