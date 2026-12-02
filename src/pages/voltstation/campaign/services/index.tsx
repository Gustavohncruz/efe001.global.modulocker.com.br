/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetVoltsCampaignByIdService,
  useGetVoltsCampaignService,
  useGetVoltsZipcodeService,
  useGetVoltsDevicesService,
  useGetVoltsFilesService,
  useGetVoltsOwnersService,
  usePostVoltsCampaignActivateService,
  usePostVoltsCampaignCreateService,
  usePostVoltsCampaignInactivateService,
  usePostVoltsCampaignLockDevicesService,
  usePostVoltsCampaignMediaRefreshService,
  usePostVoltsCampaignUnlockDevicesService,
  usePutVoltsCampaignUpdateService
} from '@/services/voltstation'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import type { IVoltsCampaignResponse } from '../../types'

export const useServicesGetVoltsCampaign = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: campaignData, info: campaignInfo } = {} as any,
    mutate: getVoltsCampaign,
    isLoading,
    isValidating
  } = useGetVoltsCampaignService(params, options)

  return {
    campaignData,
    campaignInfo,
    getVoltsCampaign,
    loadingCampaign: isLoading,
    refreshingCampaign: isValidating
  }
}

export const useServicesGetVoltsCampaignById = (campaignId?: string) => {
  const {
    data: { data: campaignData } = {} as any,
    isLoading,
    isValidating
  } = useGetVoltsCampaignByIdService(campaignId)

  return {
    campaign: campaignData?.[0] as IVoltsCampaignResponse | undefined,
    loadingCampaign: isLoading || isValidating
  }
}

export const useServicesVoltsCampaignForm = () => {
  const { mutate: postCampaignCreate, isLoading: loadingCreate } =
    usePostVoltsCampaignCreateService()

  const { mutate: putCampaignUpdate, isLoading: loadingUpdate } =
    usePutVoltsCampaignUpdateService()

  return {
    postCampaignCreate,
    loadingCreate,
    putCampaignUpdate,
    loadingUpdate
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

export const useServicesGetVoltsDevicesList = () => {
  const {
    data: { data: devicesData } = {} as any,
    isLoading,
    isValidating
  } = useGetVoltsDevicesService(undefined)

  return {
    devicesData,
    loadingDevices: isLoading || isValidating
  }
}

export const useServicesGetVoltsFilesList = () => {
  const {
    data: { data: filesData } = {} as any,
    isLoading,
    isValidating
  } = useGetVoltsFilesService(undefined)

  return {
    filesData,
    loadingFiles: isLoading || isValidating
  }
}

export const useServicesVoltsCampaignActions = () => {
  const { mutate: postCampaignActivate, isLoading: loadingActivate } =
    usePostVoltsCampaignActivateService()

  const { mutate: postCampaignInactivate, isLoading: loadingInactivate } =
    usePostVoltsCampaignInactivateService()

  const { mutate: postCampaignLockDevices, isLoading: loadingLock } =
    usePostVoltsCampaignLockDevicesService()

  const { mutate: postCampaignUnlockDevices, isLoading: loadingUnlock } =
    usePostVoltsCampaignUnlockDevicesService()

  const { mutate: postCampaignMediaRefresh, isLoading: loadingMediaRefresh } =
    usePostVoltsCampaignMediaRefreshService()

  return {
    postCampaignActivate,
    loadingActivate,
    postCampaignInactivate,
    loadingInactivate,
    postCampaignLockDevices,
    loadingLock,
    postCampaignUnlockDevices,
    loadingUnlock,
    postCampaignMediaRefresh,
    loadingMediaRefresh
  }
}

export const useServicesVoltsZipcode = () => {
  const { mutate: getCepInfo, isLoading: loadingCep } =
    useGetVoltsZipcodeService()

  return { getCepInfo, loadingCep }
}
