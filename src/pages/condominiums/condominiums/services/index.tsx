/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useDeleteCondoInactivate,
  useGetCondoActivation,
  useGetCondoSettingsService,
  useGetCondominiums,
  usePatchCondoSettingsService,
  usePostCondoActivate,
  usePostCondoActivateInstallation,
  usePostCondoVersion,
  usePostCondominiums,
  usePostCondoReactivate,
  usePostCondoSync,
  usePutCondominiums,
  usePutModulockerConnStateService,
  useSearchCondominiums,
  usePutCondoLocationService,
  useGetModulockersByCondoService,
  useGetCondoModulockerInfoBySerialService,
  useGetDeviceBySerialService,
  usePostCondoModulockerAddService,
  usePostCondoModulockerRemoveService,
  usePutCondoModulockerInfoService,
  usePutModulocker,
  useZipcode as useZipcodeService,
} from '@/services/condominiums'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import type { ICondoScanModulocker, ResidentPlatform } from '../../types'
import { toCondoCardList } from '../transformers'

export const useGetCondominiumsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: condosData, info: condosInfo } = {} as any,
    mutate: getCondominiums,
    isLoading,
    isValidating,
  } = useGetCondominiums(params, options)

  return {
    condosData,
    condosInfo,
    getCondominiums,
    loadingCondos: isLoading,
    refreshingCondos: isValidating,
  }
}

/**
 * Listagem de condomínios pelo POST /condo-management/search: os filtros ativos
 * viram o corpo da busca e as linhas já saem daqui prontas para o card.
 * Diferente do GET, a busca não dispara sozinha — a tela chama `searchCondos`
 * quando os filtros mudam.
 */
export const useSearchCondominiumsService = (
  params: (Pagination & { search?: string }) | any
) => {
  const {
    data,
    mutate: searchCondos,
    isLoading,
  } = useSearchCondominiums(params)

  const condosData = useMemo(() => toCondoCardList(data?.data), [data])

  return {
    condosData,
    condosInfo: data?.info,
    searchCondos,
    /** Primeira busca: ainda não há lista na tela, então vale o skeleton. */
    loadingCondos: isLoading && !data,
    refreshingCondos: isLoading,
  }
}

export const useCondominiumsForm = () => {
  const { mutate: postCondominiums, isLoading: loadingPost } =
    usePostCondominiums()

  const { mutate: putCondominiums, isLoading: loadingPut } =
    usePutCondominiums()

  return {
    postCondominiums,
    putCondominiums,
    loadingForm: loadingPost || loadingPut,
  }
}

export const useServicesPutCondoLocation = () => {
  const { mutate: putCondoLocation, isLoading: savingLocation } =
    usePutCondoLocationService()

  return { putCondoLocation, savingLocation }
}

export const useZipcode = () => {
  const { mutate: getCepInfo, ...rest } = useZipcodeService()

  return { getCepInfo, ...rest }
}

export const useCondominiumsActions = () => {
  const { mutate: postCondoSync, isLoading: loadingSync } = usePostCondoSync()

  const { mutate: postCondoActivate, isLoading: loadingActivate } =
    usePostCondoActivate()

  const { mutate: deleteCondoInactivate, isLoading: loadingInactivate } =
    useDeleteCondoInactivate()

  const {
    mutate: postCondoActivateInstallation,
    isLoading: loadingActivateInstallation,
  } = usePostCondoActivateInstallation()

  const { mutate: postCondoVersion, isLoading: loadingVersion } =
    usePostCondoVersion()

  return {
    postCondoSync,
    loadingSync,
    postCondoActivate,
    loadingActivate,
    deleteCondoInactivate,
    loadingInactivate,
    postCondoActivateInstallation,
    loadingActivateInstallation,
    postCondoVersion,
    loadingVersion,
  }
}

/**
 * Varredura do parque: quais modulockers do condomínio entram na varredura de
 * conexão. É operação, não consulta — não se confunde com a jornada de ativação,
 * que só mostra o resultado de uma ativação já ocorrida.
 */
export const useServicesScanModulockers = (
  condoId: string,
  enabled: boolean
) => {
  const {
    data: scanModulockers,
    isLoading,
    mutate: refetchScanModulockers,
  } = useGetModulockersByCondoService(condoId, { enabled })

  const { mutate: putModulockerConnState, isLoading: loadingConnState } =
    usePutModulockerConnStateService()

  return {
    scanModulockers,
    refetchScanModulockers,
    putModulockerConnState,
    loadingScanModulockers: isLoading,
    savingScanModulockers: loadingConnState,
  }
}

/**
 * Jornada da ativação no Modulocker de um condomínio: resultado consolidado,
 * etapas por dispositivo e o reenvio (liberado só com a janela expirada).
 */
export const useCondoActivationService = (condoId: string, enabled: boolean) => {
  const {
    activation,
    isLoading,
    mutate: refetchActivation,
  } = useGetCondoActivation(condoId, { enabled })

  const { mutate: postCondoReactivate, isLoading: loadingReactivate } =
    usePostCondoReactivate()

  return {
    journey: activation?.journey ?? [],
    result: activation?.result ?? null,
    // Sem registro da janela no Redis (TTL expirado) o reenvio é liberado.
    canReactivate: (activation?.windowTtlSeconds ?? -2) <= 0,
    refetchActivation,
    postCondoReactivate,
    loadingActivation: isLoading || loadingReactivate,
  }
}

/**
 * @param platform versão do condomínio: a nova vincula pelo grupo do device no
 * ews008, o legado pela tabela de vínculo do ews034
 * @returns a lista lida do ews034 nas duas versões
 */
export const useServicesCondoModulockers = (
  condoId?: string,
  platform?: ResidentPlatform,
  options?: CustomSWRConfiguration
) => {
  const {
    data,
    isLoading,
    isValidating,
    mutate: getCondoModulockers,
  } = useGetModulockersByCondoService(condoId, {
    ...options,
    enabled: !!condoId && !!platform && (options?.enabled ?? true),
  })

  const { mutate: getInfoBySerial, isLoading: loadingInfo } =
    useGetCondoModulockerInfoBySerialService()
  const { mutate: getDeviceBySerial, isLoading: loadingDevice } =
    useGetDeviceBySerialService()
  const { mutate: postAdd, isLoading: loadingAdd } =
    usePostCondoModulockerAddService()
  const { mutate: postRemove, isLoading: loadingRemove } =
    usePostCondoModulockerRemoveService()
  const { mutate: putInfo, isLoading: loadingPutInfo } =
    usePutCondoModulockerInfoService()
  const { mutate: putDevice, isLoading: loadingPutDevice } = usePutModulocker()

  const findDevice = async (serialNumber: string) => {
    const device = (await getDeviceBySerial(serialNumber))?.data?.[0]
    if (!device) throw new Error('Modulocker não encontrado na plataforma nova.')
    return device
  }

  const linkModulocker = async (serialNumber: string) => {
    if (!condoId) return

    if (platform === 'new') {
      const device = await findDevice(serialNumber)
      if (device.mlGroup?.ownerId === condoId)
        throw new Error('O modulocker já está vinculado a este condomínio.')
      return await putDevice({
        id: device.id,
        description: device.description,
        ownerId: condoId,
      })
    }

    const info = (await getInfoBySerial(serialNumber))?.data?.[0]
    if (!info) throw new Error('Modulocker não encontrado no cadastro.')
    if (info.condo?.id === condoId)
      throw new Error('O modulocker já está vinculado a este condomínio.')
    return await postAdd({ id: info.id, condo: condoId })
  }

  const updateModulocker = async (
    modulocker: ICondoScanModulocker,
    description: string
  ) => {
    if (platform === 'new') {
      const device = await findDevice(modulocker.serialNumber)
      return await putDevice({
        id: device.id,
        description: description.toUpperCase(),
        ownerId: condoId,
      })
    }

    return await putInfo({
      id: modulocker.id,
      description: description.toUpperCase(),
    })
  }

  const unlinkModulocker = async (modulocker: ICondoScanModulocker) => {
    if (!condoId) return

    if (platform === 'new') {
      const device = await findDevice(modulocker.serialNumber)
      return await putDevice({
        id: device.id,
        description: device.description,
        ownerId: null,
      })
    }

    return await postRemove({ id: modulocker.id, condo: condoId })
  }

  return {
    condoModulockers: data ?? [],
    getCondoModulockers,
    linkModulocker,
    updateModulocker,
    unlinkModulocker,
    loadingCondoModulockers: isLoading,
    refreshingCondoModulockers: isValidating,
    savingCondoModulocker:
      loadingInfo ||
      loadingDevice ||
      loadingAdd ||
      loadingRemove ||
      loadingPutInfo ||
      loadingPutDevice,
  }
}

export const useServicesCondoEnrollMode = (condoId: string, enabled: boolean) => {
  const {
    data: settings,
    isLoading,
    isValidating,
    mutate: getSettings
  } = useGetCondoSettingsService(enabled ? condoId : undefined)

  const { mutate: patchCondoSettings, isLoading: savingEnrollMode } =
    usePatchCondoSettingsService()

  const setDirectResidentEnroll = async (directResidentEnroll: boolean) => {
    const saved = await patchCondoSettings(condoId, { directResidentEnroll })
    await getSettings()
    return saved
  }

  return {
    directResidentEnroll: settings?.directResidentEnroll,
    loadingEnrollMode: isLoading,
    refreshingEnrollMode: isValidating,
    setDirectResidentEnroll,
    savingEnrollMode
  }
}
