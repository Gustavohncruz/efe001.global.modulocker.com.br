/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useCreateMlswService,
  useGetDraftSettingsCodeService,
  useGetMlswByIdService,
  useGetMlswOptionsService,
  useGetMlswSettingsService,
  useGetVenueHistoryService,
  useLinkVenueService,
  useSearchMlswService,
  useUnlinkVenueService,
  useUpdateMlswSettingsService
} from '@/services/mlsw'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesSearchMlsw = (
  params: (Pagination & { search?: string }) | any
) => {
  const {
    data,
    mutate: searchMlsw,
    isLoading
  } = useSearchMlswService(params)

  const { data: mlswData, info: mlswInfo } = data ?? ({} as any)

  return {
    mlswData,
    mlswInfo,
    searchMlsw,
    /** Primeira busca: ainda não há lista na tela, então vale o skeleton. */
    loadingMlsw: isLoading && !data,
    refreshingMlsw: isLoading
  }
}

export const useServicesMlswOptions = (
  limit?: number,
  options?: CustomSWRConfiguration
) => {
  const { data: { data: mlswData } = {} as any, isLoading } =
    useGetMlswOptionsService(limit, options)

  return { mlswData, loadingMlsw: isLoading }
}

export const useServicesGetMlswDetail = (
  mlswId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data: mlswDetail, isLoading: loadingDetail } = useGetMlswByIdService(
    mlswId,
    options
  )

  const { data: provisioning, isLoading: loadingProvisioning } =
    useGetDraftSettingsCodeService(mlswId, options)

  return {
    mlswDetail,
    draftSettingsCode: provisioning?.draftSettingsCode,
    loadingDetail,
    loadingProvisioning
  }
}

export const useServicesMlswSettings = (
  mlswId?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: settingsData,
    mutate: getSettings,
    isLoading
  } = useGetMlswSettingsService(mlswId, options)

  const { mutate: saveSettings, isLoading: savingSettings } =
    useUpdateMlswSettingsService(mlswId ?? '')

  return {
    settingsData,
    getSettings,
    saveSettings,
    savingSettings,
    loadingSettings: isLoading
  }
}

export const useServicesVenueLink = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: venueHistory,
    mutate: getVenueHistory,
    isLoading: loadingHistory
  } = useGetVenueHistoryService(serialNumber, options)

  const { mutate: linkVenue, isLoading: linking } = useLinkVenueService(
    serialNumber ?? ''
  )

  const { mutate: unlinkVenue, isLoading: unlinking } = useUnlinkVenueService(
    serialNumber ?? ''
  )

  return {
    venueHistory,
    getVenueHistory,
    linkVenue,
    unlinkVenue,
    linking,
    unlinking,
    loadingHistory
  }
}

export const useServicesCreateMlsw = () => {
  const { mutate: createMlsw, isLoading: creatingMlsw } = useCreateMlswService()

  return { createMlsw, creatingMlsw }
}
