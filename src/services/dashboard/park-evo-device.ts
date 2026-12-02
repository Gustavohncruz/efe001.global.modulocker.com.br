import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IDeviceHistoryResponse,
  IGetDevicesResponse
} from '@/pages/condominiums/control-panel/types'
import type { ITransactionsResponse } from '@/pages/condominiums/types'
import type { IEventsResponse } from '@/pages/condominiums/events/types'
import type { TransactionIntervals } from '@/pages/condominiums/dashboard/types'
import type {
  DeviceDeliveryStats,
  ParkEvoShellResult,
  PlatformHealthSnapshot,
  SearchFilter
} from '@/pages/dashboard/types'
import type { CustomSWRConfiguration, PaginationInfo } from '@/types/common'

/**
 * @param serialNumber serial do Modulocker
 * @returns a leitura de status mais recente que deu certo, sem o payload
 */
export const useGetParkEvoLastStatusService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `/device-status-cache/${encodeURIComponent(serialNumber ?? '')}`,
      params: { 'order[desc]': 'fetchedAt', 'ok[eq]': true, limit: 1 }
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IDeviceHistoryResponse | undefined, ...rest }
}

/**
 * @param id leitura do histórico de status
 * @returns a leitura com o payload completo (boxes, energia)
 */
export const useGetParkEvoStatusSnapshotService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/device-status-cache/history/${encodeURIComponent(id ?? '')}` },
    undefined,
    { enabled: !!id, ...options }
  )

  return { data: data as IGetDevicesResponse | undefined, ...rest }
}

/**
 * @param serialNumber serial do Modulocker
 * @param interval janela do período
 */
export const useGetParkEvoDeliveryStatsService = (
  serialNumber: string | undefined,
  interval: TransactionIntervals,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/delivery/stats', params: { interval, mlSN: serialNumber } },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as DeviceDeliveryStats | undefined, ...rest }
}

export interface SearchBody {
  filters: SearchFilter[]
  order: { attribute: string; direction: 'asc' | 'desc' }
  limit: number
  offset: number
}

/**
 * @param body corpo da busca; `null` não busca
 * @returns a página de encomendas com o destinatário expandido
 */
export const useGetParkEvoDeliverySearchService = (
  body: SearchBody | null,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/delivery/search',
      method: 'POST',
      data: { query: '', expand: true, ...body }
    },
    undefined,
    { enabled: !!body, ...options }
  )

  return {
    data: data as
      | { data: ITransactionsResponse[]; info: PaginationInfo }
      | undefined,
    ...rest
  }
}

/** @param body corpo da busca; `null` não busca */
export const useGetParkEvoEventSearchService = (
  body: SearchBody | null,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/modulocker-event/search',
      method: 'POST',
      data: { query: '', expand: true, ...body }
    },
    undefined,
    { enabled: !!body, ...options }
  )

  return {
    data: data as { data: IEventsResponse[]; info: PaginationInfo } | undefined,
    ...rest
  }
}

export const usePostParkEvoDriverRestoreService = () => {
  const { mutate, ...rest } = useMutate(
    '/mqtt/driver-restore-background',
    'POST'
  )

  const restore = async (serialNumber: string, tags: number[]) =>
    await mutate({ data: { serialNumber, tags } })

  return { mutate: restore, ...rest }
}

export const usePostParkEvoCameraCheckService = () => {
  const { mutate, ...rest } = useMutate('/mqtt/camera-check', 'POST')

  const check = async (serialNumber: string) =>
    (await mutate({ data: { serialNumber } })) as ParkEvoShellResult | undefined

  return { mutate: check, ...rest }
}

export const useGetParkEvoDeviceQueuesService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/platform-health/indicators',
      params: { serialNumber, itemsLimit: 50 }
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as PlatformHealthSnapshot | undefined, ...rest }
}

export const usePostParkEvoSyncResidentsService = () => {
  const { mutate, ...rest } = useMutate('/condo-modulocker-info', 'POST')

  const sync = async (serialNumber: string) =>
    await mutate({
      url: `/condo-modulocker-info/${encodeURIComponent(serialNumber)}/sync-residents`
    })

  return { mutate: sync, ...rest }
}

export const usePostParkEvoFullResyncService = () => {
  const { mutate, ...rest } = useMutate('/condo-modulocker-info', 'POST')

  const resync = async (serialNumber: string) =>
    await mutate({
      url: `/condo-modulocker-info/${encodeURIComponent(serialNumber)}/full-resync`
    })

  return { mutate: resync, ...rest }
}
