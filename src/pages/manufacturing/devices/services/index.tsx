/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetManufacturedDeviceService,
  useGetManufacturedDevicesService,
  usePatchFlashStateService
} from '@/services/manufacturing'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetDevices = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: devicesData, info: devicesInfo } = {} as any,
    mutate: getDevices,
    isLoading,
    isValidating
  } = useGetManufacturedDevicesService(params, options)

  return {
    devicesData,
    devicesInfo,
    getDevices,
    isLoading,
    isValidating
  }
}

export const useServicesGetDevice = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: device,
    mutate: getDevice,
    isLoading,
    isValidating
  } = useGetManufacturedDeviceService(id, options)

  return {
    device,
    getDevice,
    loadingDevice: isLoading || isValidating
  }
}

export const useServicesDeviceActions = () => {
  const { mutate: patchFlashState, isLoading: updatingFlashState } =
    usePatchFlashStateService()

  return {
    patchFlashState,
    updatingFlashState
  }
}
