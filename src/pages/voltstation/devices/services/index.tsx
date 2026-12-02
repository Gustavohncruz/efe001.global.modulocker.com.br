/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetVoltsDeviceByIdService,
  useGetVoltsDevicesForcedSettingsService,
  useGetVoltsDevicesService,
  useGetVoltsOwnersService,
  usePostVoltsDevicesGenerateService,
  usePostVoltsDevicesTransferService,
  usePostVoltsDevicesWriteSettingsService,
  usePutVoltsDevicesLinkOwnerService,
  usePutVoltsDevicesUpdateService
} from '@/services/voltstation'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import type { IVoltsDeviceResponse } from '../../types'

export const useServicesGetVoltsDevices = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: devicesData, info: devicesInfo } = {} as any,
    mutate: getVoltsDevices,
    isLoading,
    isValidating
  } = useGetVoltsDevicesService(params, options)

  return {
    devicesData,
    devicesInfo,
    getVoltsDevices,
    loadingDevices: isLoading,
    refreshingDevices: isValidating
  }
}

export const useServicesGetVoltsDeviceById = (deviceId: string) => {
  const {
    data: { data: devicesData } = {} as any,
    isLoading,
    isValidating
  } = useGetVoltsDeviceByIdService(deviceId)

  return {
    deviceData: devicesData?.[0] as IVoltsDeviceResponse | undefined,
    loadingDevice: isLoading || isValidating
  }
}

export const useServicesVoltsDevicesActions = () => {
  const { mutate: postDevicesGenerate, isLoading: loadingGenerate } =
    usePostVoltsDevicesGenerateService()

  const { mutate: putDevicesLinkOwner, isLoading: loadingLinkOwner } =
    usePutVoltsDevicesLinkOwnerService()

  const { mutate: postDevicesTransfer, isLoading: loadingTransfer } =
    usePostVoltsDevicesTransferService()

  const { mutate: putDevicesUpdate, isLoading: loadingUpdate } =
    usePutVoltsDevicesUpdateService()

  return {
    postDevicesGenerate,
    loadingGenerate,
    putDevicesLinkOwner,
    loadingLinkOwner,
    postDevicesTransfer,
    loadingTransfer,
    putDevicesUpdate,
    loadingUpdate
  }
}

export const useServicesVoltsDevicesSettings = () => {
  const { mutate: postDevicesWriteSettings, isLoading: loadingWriteSettings } =
    usePostVoltsDevicesWriteSettingsService()

  const { mutate: getDevicesForcedSettings, isLoading: loadingForcedSettings } =
    useGetVoltsDevicesForcedSettingsService()

  return {
    postDevicesWriteSettings,
    loadingWriteSettings,
    getDevicesForcedSettings,
    loadingForcedSettings
  }
}

export const useServicesGetVoltsOwnersList = () => {
  const {
    data: { data: ownersData } = {} as any,
    isLoading,
    isValidating
  } = useGetVoltsOwnersService(undefined)

  return {
    ownersData,
    loadingOwners: isLoading || isValidating
  }
}
