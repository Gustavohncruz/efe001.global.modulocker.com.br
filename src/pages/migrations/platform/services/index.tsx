/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetPlatformMigrationByIdService,
  useGetPlatformMigrationItemsService,
  useGetPlatformMigrationsService,
  usePostPlatformMigrationCreateService,
  usePostPlatformMigrationItemRetryService,
  usePostPlatformMigrationRunNowService
} from '@/services/migrations'
import { useGetArtifactsService } from '@/services/manufacturing'
import { useGetLegacyModulocker } from '@/services/legacy'
import { useGetCondoModulockers } from '@/services/condominiums'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import { EVO_ARTIFACT_DEVICE_TYPE } from '../helpers'

export const useServicesGetPlatformMigrations = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: migrationsData, info: migrationsInfo } = {} as any,
    mutate: getPlatformMigrations,
    isLoading,
    isValidating
  } = useGetPlatformMigrationsService(params, options)

  return {
    migrationsData,
    migrationsInfo,
    getPlatformMigrations,
    loadingMigrations: isLoading,
    refreshingMigrations: isValidating
  }
}

export const useServicesGetPlatformMigration = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: migration,
    mutate: getPlatformMigration,
    isLoading,
    isValidating
  } = useGetPlatformMigrationByIdService(id, options)

  return {
    migration,
    getPlatformMigration,
    loadingMigration: isLoading || isValidating
  }
}

export const useServicesGetPlatformMigrationItems = (
  migrationId: string | undefined,
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: itemsData, info: itemsInfo } = {} as any,
    mutate: getPlatformMigrationItems,
    isLoading,
    isValidating
  } = useGetPlatformMigrationItemsService(migrationId, params, options)

  return {
    itemsData,
    itemsInfo,
    getPlatformMigrationItems,
    loadingItems: isLoading,
    refreshingItems: isValidating
  }
}

export const useServicesPlatformMigrationActions = () => {
  const { mutate: postPlatformMigrationCreate, isLoading: creating } =
    usePostPlatformMigrationCreateService()
  const { mutate: postPlatformMigrationRunNow, isLoading: runningNow } =
    usePostPlatformMigrationRunNowService()
  const { mutate: postPlatformMigrationItemRetry, isLoading: retrying } =
    usePostPlatformMigrationItemRetryService()

  return {
    postPlatformMigrationCreate,
    creating,
    postPlatformMigrationRunNow,
    runningNow,
    postPlatformMigrationItemRetry,
    retrying
  }
}

// APKs elegíveis para a migração. O filtro por tipo de device vai ao servidor:
// a tela nunca chega a baixar firmware de controladora.
export const useServicesGetEvoArtifacts = (
  params?: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: artifactsData } = {} as any,
    isLoading,
    isValidating
  } = useGetArtifactsService(
    {
      limit: 200,
      offset: 0,
      'deviceType[eq]': EVO_ARTIFACT_DEVICE_TYPE,
      ...params
    },
    { revalidateOnFocus: false, ...options }
  )

  return {
    artifactsData,
    loadingArtifacts: isLoading || isValidating
  }
}

// O alvo da migração é o parque LEGADO, que vive num inventário separado.
export const useServicesGetLegacyDevices = (
  params?: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: devicesData } = {} as any,
    isLoading,
    isValidating
  } = useGetLegacyModulocker(
    { limit: 500, offset: 0, ...params },
    { revalidateOnFocus: false, ...options }
  )

  return {
    devicesData,
    loadingDevices: isLoading || isValidating
  }
}

// Destinos possíveis numa migração para novo serial: os dispositivos já
// cadastrados na plataforma NOVA. O device de destino precisa existir e estar
// provisionado no ews008 antes da migração — é de lá que saem as credenciais de
// broker que o comando leva.
export const useServicesGetCondoDevices = (
  params?: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: condoDevicesData } = {} as any,
    isLoading,
    isValidating
  } = useGetCondoModulockers(
    { limit: 500, offset: 0, ...params },
    { revalidateOnFocus: false, ...options }
  )

  return {
    condoDevicesData,
    loadingCondoDevices: isLoading || isValidating
  }
}
