/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo } from 'react'
import {
  useGetArtifactsService,
  useGetCampaignByIdService,
  useGetCampaignsService,
  useGetCampaignDeviceOptionsService,
  useGetMlswDeviceOptionsService,
  usePostCampaignCreateService,
  usePostTargetRetriggerService
} from '@/services/manufacturing'
import { useGetLegacyModulocker } from '@/services/legacy'
import { useGetGvModulockersList } from '@/services/self-storage'
import { useServicesAllModems } from '@/pages/network-devices/modems/services'
import {
  isLegacyCondoDeviceType,
  isMlgvswDeviceType,
  isModemDeviceType,
  isSelfStorageDeviceType,
  type ICampaignDeviceOption,
  type ICampaignTargetOption,
  type IMlswDeviceOption
} from '@/pages/manufacturing/types'
import type { ILegacyModulockerResponse } from '@/pages/legacy/types'
import type { IModulockerResponse } from '@/pages/self-storage/types'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetCampaigns = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: campaignsData, info: campaignsInfo } = {} as any,
    mutate: getCampaigns,
    isLoading,
    isValidating
  } = useGetCampaignsService(params, options)

  return {
    campaignsData,
    campaignsInfo,
    getCampaigns,
    isLoading,
    isValidating
  }
}

export const useServicesGetCampaign = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: campaign,
    mutate: getCampaign,
    isLoading,
    isValidating
  } = useGetCampaignByIdService(id, options)

  return {
    campaign,
    getCampaign,
    loadingCampaign: isLoading || isValidating
  }
}

export const useServicesCampaignActions = () => {
  const { mutate: postCampaignCreate, isLoading: creating } =
    usePostCampaignCreateService()
  const { mutate: postTargetRetrigger, isLoading: retriggering } =
    usePostTargetRetriggerService()

  return {
    postCampaignCreate,
    creating,
    postTargetRetrigger,
    retriggering
  }
}

export const useServicesGetArtifacts = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: artifactsData } = {} as any,
    isLoading,
    isValidating
  } = useGetArtifactsService(params, options)

  return {
    artifactsData,
    loadingArtifacts: isLoading || isValidating
  }
}

const upper = (value?: string | null) => value?.toUpperCase() ?? ''

/**
 * Alvos de uma campanha, no inventário correspondente ao tipo do artefato.
 *
 * São cinco parques distintos e sem endpoint comum: o EVO em `/devices`, o
 * legado (Delphi) em `/modulockerLegacy`, o guarda-volumes em `/mlsw/search`, o
 * self-storage em `/gv/modulocker/set/{accountType}` (só buscado quando é o
 * tipo escolhido) e o modem em `/network-device/modem/search`, que é de outro
 * domínio (ews045). Os hooks rodam sempre — regra dos hooks —, e é a escolha
 * abaixo que decide qual lista a tela enxerga; sem isso, campanha de condomínio
 * legado, de guarda-volumes, de self-storage ou de modem fica sem alvo
 * selecionável — ou, pior, recebe a lista de outro parque, que é o que
 * acontecia com o modem antes deste ramo.
 */
export const useServicesCampaignTargets = (
  deviceType?: string | null,
  params?: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const listParams = params ?? { limit: 500, offset: 0 }
  const swrOptions = { revalidateOnFocus: false, ...options }

  const {
    data: { data: evoDevices } = {} as any,
    isLoading: evoLoading,
    isValidating: evoValidating
  } = useGetCampaignDeviceOptionsService(listParams, swrOptions)

  const {
    data: { data: legacyDevices } = {} as any,
    isLoading: legacyLoading,
    isValidating: legacyValidating
  } = useGetLegacyModulocker(listParams, swrOptions)

  const {
    data: { data: mlswDevices } = {} as any,
    isLoading: mlswLoading,
    isValidating: mlswValidating
  } = useGetMlswDeviceOptionsService(listParams, swrOptions)

  const { modems, loadingModems } = useServicesAllModems()

  const {
    data: { data: selfStorageDevices } = {} as any,
    mutate: getSelfStorageDevices,
    isLoading: selfStorageLoading
  } = useGetGvModulockersList()

  const isLegacy = isLegacyCondoDeviceType(deviceType)
  const isMlgvsw = isMlgvswDeviceType(deviceType)
  const isModem = isModemDeviceType(deviceType)
  const isSelfStorage = isSelfStorageDeviceType(deviceType)

  useEffect(() => {
    if (isSelfStorage) getSelfStorageDevices()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSelfStorage])

  const targetsData = useMemo<ICampaignTargetOption[]>(() => {
    if (isLegacy)
      return ((legacyDevices ?? []) as ILegacyModulockerResponse[]).map(
        (device) => ({
          serialNumber: device.serialNumber,
          label: upper(device.description) || device.serialNumber
        })
      )

    if (isMlgvsw)
      return ((mlswDevices ?? []) as IMlswDeviceOption[]).map((device) => ({
        serialNumber: device.serialNumber,
        label: upper(device.description) || device.serialNumber,
        description: device.venue?.name ?? undefined
      }))

    if (isSelfStorage)
      return ((selfStorageDevices ?? []) as IModulockerResponse[]).map(
        (device) => ({
          serialNumber: device.serialNumber,
          label: upper(device.description) || device.serialNumber
        })
      )

    if (isModem)
      return modems.map((modem) => ({
        serialNumber: modem.serialNumber ?? '',
        label: upper(modem.description) || modem.serialNumber || '',
        description: upper(modem.ssid) || undefined
      }))

    return ((evoDevices ?? []) as ICampaignDeviceOption[]).map((device) => ({
      serialNumber: device.serialNumber,
      label: upper(device.mlGroup?.ownerDescription) || device.serialNumber,
      description: upper(device.description) || undefined
    }))
  }, [
    isLegacy,
    isMlgvsw,
    isSelfStorage,
    isModem,
    legacyDevices,
    mlswDevices,
    selfStorageDevices,
    evoDevices,
    modems
  ])

  const loadingTargets = isLegacy
    ? legacyLoading || legacyValidating
    : isMlgvsw
      ? mlswLoading || mlswValidating
      : isSelfStorage
        ? selfStorageLoading
        : isModem
        ? loadingModems
        : evoLoading || evoValidating

  return { targetsData, loadingTargets }
}
