/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IVoltsDeviceForcedSettings,
  IVoltsDeviceGenerate,
  IVoltsDeviceLinkOwner,
  IVoltsDeviceResponse,
  IVoltsDeviceTransfer,
  IVoltsDeviceUpdate,
  IVoltsDeviceWriteSettings
} from '@/pages/voltstation/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetVoltsDevicesService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/devices',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsDeviceResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetVoltsDeviceByIdService = (
  deviceId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/devices',
      params: deviceId ? { 'id[eq]': deviceId } : undefined
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsDeviceResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePostVoltsDevicesGenerateService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/devices/generate', 'POST')

  const postDevicesGenerate = async (data: IVoltsDeviceGenerate) =>
    await mutate({ data })

  return { mutate: postDevicesGenerate, ...rest }
}

export const usePutVoltsDevicesLinkOwnerService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/devices/change/owner',
    'PUT'
  )

  const putDevicesLinkOwner = async (data: IVoltsDeviceLinkOwner) =>
    await mutate({ data })

  return { mutate: putDevicesLinkOwner, ...rest }
}

export const usePostVoltsDevicesTransferService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/devices/transfer', 'POST')

  const postDevicesTransfer = async (data: IVoltsDeviceTransfer) =>
    await mutate({ data })

  return { mutate: postDevicesTransfer, ...rest }
}

export const usePutVoltsDevicesUpdateService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/devices', 'PUT')

  const putDevicesUpdate = async (data: IVoltsDeviceUpdate) =>
    await mutate({ data })

  return { mutate: putDevicesUpdate, ...rest }
}

export const usePostVoltsDevicesWriteSettingsService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/actions/write-settings',
    'POST'
  )

  const postDevicesWriteSettings = async (data: IVoltsDeviceWriteSettings) =>
    await mutate({ data })

  return { mutate: postDevicesWriteSettings, ...rest }
}

export const useGetVoltsDevicesForcedSettingsService = () => {
  const { mutate, ...rest } = useMutate(
    '/voltstation/devices/draftsettings/force',
    'GET'
  )

  const getDevicesForcedSettings = async (serialNumber: string) =>
    (await mutate({
      url: `/voltstation/devices/draftsettings/force/${serialNumber}`
    })) as IVoltsDeviceForcedSettings

  return { mutate: getDevicesForcedSettings, ...rest }
}
