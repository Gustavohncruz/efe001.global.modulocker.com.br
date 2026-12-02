import { useMemo } from 'react'
import {
  useGetParkEvoConnectionsService,
  useGetParkEvoDeviceService,
  useGetParkEvoDropsService,
  useGetParkEvoEventsService,
  useGetParkEvoBatteryService,
  useGetParkEvoDevicesService,
  useGetParkEvoHistoryService,
  useGetParkEvoSimService,
  useGetParkEvoSimHistoryService,
  useGetParkEvoSnapshotService,
  useGetParkEvoBrokerSeriesService,
  useGetParkEvoKeepaliveSeriesService
} from '@/services/dashboard'
import {
  useGetParkEvoDeliveryStatsService,
  useGetParkEvoDeviceQueuesService,
  useGetParkEvoLastStatusService,
  useGetParkEvoStatusSnapshotService,
  useGetParkEvoDeliverySearchService,
  useGetParkEvoEventSearchService,
  usePostParkEvoCameraCheckService,
  usePostParkEvoDriverRestoreService,
  usePostParkEvoFullResyncService,
  usePostParkEvoSyncResidentsService,
  type SearchBody
} from '@/services/dashboard'
import { usePostPlatformActionService } from '@/services/dashboard/platform-health'
import {
  useCameraReset,
  useGetCondoModulockers,
  usePostDeviceDiagnostics
} from '@/services/condominiums'
import type { ICondoModulockerResponse } from '@/pages/condominiums/types'
import type { TransactionIntervals } from '@/pages/condominiums/dashboard/types'
import {
  useGetDeliveryInboxExhaustedService,
  useGetDeliveryInboxSummaryService,
  usePostDeliveryInboxRetriggerService,
  usePostDeliveryInboxEncerrarService,
  useGetResidentOutboxFailedService,
  usePostResidentOutboxRetriggerService,
  usePostResidentOutboxCancelService,
  useGetSyncTimelineService
} from '@/services/dashboard'
import type { SyncTimelineSource } from '@/pages/dashboard/types'
import type { Pagination, PaginationInfo } from '@/types/common'

const REFRESH_INTERVAL_MS = 60_000

const SIM_REFRESH_INTERVAL_MS = 30_000

export const useServicesGetParkEvoSnapshot = () => {
  const { data, isLoading, isValidating, isFetched, error, mutate } =
    useGetParkEvoSnapshotService({ refreshInterval: REFRESH_INTERVAL_MS })

  return {
    snapshot: data,
    loadingSnapshot: isLoading,
    refreshingSnapshot: isValidating,
    fetchedSnapshot: isFetched,
    errorSnapshot: error,
    refreshSnapshot: mutate
  }
}

export const useServicesGetParkEvoDrops = (days = 7) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoDropsService(days)

  return {
    dropsData: data,
    loadingDrops: isLoading,
    refreshingDrops: isValidating,
    errorDrops: error,
    refreshDrops: mutate
  }
}

export const useServicesGetParkEvoEvents = (days = 7) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoEventsService(days)

  return {
    eventsData: data,
    loadingEvents: isLoading,
    refreshingEvents: isValidating,
    errorEvents: error,
    refreshEvents: mutate
  }
}

export const useServicesGetParkEvoBattery = (
  serialNumber?: string,
  days = 30
) => {
  const { data, isLoading, isValidating, mutate } = useGetParkEvoBatteryService(
    serialNumber,
    days
  )

  return {
    batteryData: data,
    loadingBattery: isLoading,
    refreshingBattery: isValidating,
    refreshBattery: mutate
  }
}

export const useServicesGetParkEvoDevices = (enabled = true) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoDevicesService({ enabled })

  return {
    devicesData: data?.items ?? [],
    devicesComputedAt: data?.computedAt,
    devicesTotal: data?.total ?? 0,
    loadingDevices: isLoading,
    refreshingDevices: isValidating,
    errorDevices: error,
    refreshDevices: mutate
  }
}

export const useServicesGetParkEvoDevice = (
  serialNumber?: string,
  days = 7
) => {
  const detail = useGetParkEvoDeviceService(serialNumber, days)
  const history = useGetParkEvoHistoryService(serialNumber, days)
  const connections = useGetParkEvoConnectionsService(serialNumber, days)

  const refreshDevice = () => {
    detail.mutate()
    history.mutate()
    connections.mutate()
  }

  return {
    deviceData: detail.data,
    historyData: history.data?.points ?? [],
    connectionsData: connections.data?.changes ?? [],
    connectionsFrom: connections.data?.from,
    connectionsTo: connections.data?.to,
    loadingDetail: detail.isLoading,
    loadingHistory: history.isLoading,
    loadingConnections: connections.isLoading,
    loadingDevice:
      detail.isLoading || history.isLoading || connections.isLoading,
    refreshingDevice:
      detail.isValidating || history.isValidating || connections.isValidating,
    errorDevice: detail.error,
    refreshDevice
  }
}

export const useServicesGetParkEvoBrokerSeries = (
  serialNumber: string,
  days = 7
) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoBrokerSeriesService(serialNumber, days)

  return {
    brokerSeries: data,
    loadingBrokerSeries: isLoading,
    refreshingBrokerSeries: isValidating,
    errorBrokerSeries: error,
    refreshBrokerSeries: mutate
  }
}

export const useServicesGetParkEvoKeepaliveSeries = (
  serialNumber: string,
  days = 7
) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoKeepaliveSeriesService(serialNumber, days)

  return {
    keepaliveSeries: data,
    loadingKeepaliveSeries: isLoading,
    refreshingKeepaliveSeries: isValidating,
    errorKeepaliveSeries: error,
    refreshKeepaliveSeries: mutate
  }
}

export const useServicesGetParkEvoSimHistory = (
  serialNumber?: string,
  days = 7
) => {
  const { data, isLoading, isValidating, mutate } =
    useGetParkEvoSimHistoryService(serialNumber, days, { onError: () => {} })

  return {
    simHistory: data?.points ?? [],
    loadingSimHistory: isLoading,
    refreshingSimHistory: isValidating,
    refreshSimHistory: mutate
  }
}

export const useServicesGetParkEvoSim = () => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoSimService({ refreshInterval: SIM_REFRESH_INTERVAL_MS })

  return {
    simData: data,
    loadingSim: isLoading,
    refreshingSim: isValidating,
    errorSim: error,
    refreshSim: mutate
  }
}

export const useServicesGetDeliveryInboxExhausted = (params: Pagination) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetDeliveryInboxExhaustedService(params, {
      refreshInterval: REFRESH_INTERVAL_MS,
      onError: () => {}
    })

  const info: PaginationInfo | undefined = data && {
    offset: data.offset,
    limit: data.limit,
    size: data.items.length,
    total: data.total
  }

  return {
    inboxItems: data?.items ?? [],
    inboxInfo: info,
    inboxTotal: data?.total,
    loadingInbox: isLoading,
    refreshingInbox: isValidating,
    errorInbox: error,
    refreshInbox: mutate
  }
}

export const useServicesGetDeliveryInboxSummary = (days = 7) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetDeliveryInboxSummaryService(days, {
      refreshInterval: REFRESH_INTERVAL_MS
    })

  return {
    inboxSummary: data,
    loadingInboxSummary: isLoading,
    refreshingInboxSummary: isValidating,
    errorInboxSummary: error,
    refreshInboxSummary: mutate
  }
}

export const useServicesRetriggerDeliveryInbox = () => {
  const { mutate, isLoading } = usePostDeliveryInboxRetriggerService()

  return { retrigger: mutate, retriggering: isLoading }
}

export const useServicesEncerrarDeliveryInbox = () => {
  const { mutate, isLoading } = usePostDeliveryInboxEncerrarService()

  return { encerrar: mutate, encerrando: isLoading }
}

export const useServicesGetResidentOutboxFailed = (params: Pagination) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetResidentOutboxFailedService(params, {
      refreshInterval: REFRESH_INTERVAL_MS,
      onError: () => {}
    })

  const info: PaginationInfo | undefined = data && {
    offset: data.offset,
    limit: data.limit,
    size: data.items.length,
    total: data.total
  }

  return {
    outboxItems: data?.items ?? [],
    outboxInfo: info,
    outboxTotal: data?.total,
    loadingOutbox: isLoading,
    refreshingOutbox: isValidating,
    errorOutbox: error,
    refreshOutbox: mutate
  }
}

export const useServicesRetriggerResidentOutbox = () => {
  const { mutate, isLoading } = usePostResidentOutboxRetriggerService()

  return { retrigger: mutate, retriggering: isLoading }
}

export const useServicesCancelarResidentOutbox = () => {
  const { mutate, isLoading } = usePostResidentOutboxCancelService()

  return { cancelar: mutate, cancelando: isLoading }
}

/**
 * @param source fila do item: criação de encomenda ou envio de usuário
 * @param id `inboxId` ou `outboxId`; sem ele não busca
 */
export const useServicesGetSyncTimeline = (
  source: SyncTimelineSource,
  id?: string
) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetSyncTimelineService(source, id, { onError: () => {} })

  const timelineEvents = useMemo(
    () =>
      [...(data?.events ?? [])].sort((a, b) => a.at.localeCompare(b.at)),
    [data]
  )

  return {
    timelineEvents,
    loadingTimeline: isLoading,
    refreshingTimeline: isValidating,
    errorTimeline: error,
    refreshTimeline: mutate
  }
}

/**
 * @param serialNumber serial do Modulocker
 * @returns a última leitura de status com o payload (boxes e energia)
 */
export const useServicesGetParkEvoLastStatus = (serialNumber?: string) => {
  const silencioso = { onError: () => {} }
  const lista = useGetParkEvoLastStatusService(serialNumber, silencioso)
  const id = lista.data?.data?.[0]?.id
  const leitura = useGetParkEvoStatusSnapshotService(id, silencioso)

  return {
    statusSnapshot: id ? leitura.data : undefined,
    loadingStatus: lista.isLoading || leitura.isLoading,
    refreshingStatus: lista.isValidating || leitura.isValidating,
    errorStatus: lista.error ?? leitura.error,
    refreshStatus: () => {
      lista.mutate()
      leitura.mutate()
    }
  }
}

/**
 * @param serialNumber serial do Modulocker
 * @param interval janela do período
 * @returns as estatísticas de encomendas só quando o serviço aplicou o serial
 */
export const useServicesGetParkEvoDeliveryStats = (
  serialNumber: string | undefined,
  interval: TransactionIntervals
) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoDeliveryStatsService(serialNumber, interval, {
      onError: () => {}
    })

  return {
    deliveryStats: data?.mlSN === serialNumber ? data : undefined,
    deliveryStatsSemFiltro: !!data && data.mlSN !== serialNumber,
    loadingDeliveryStats: isLoading,
    refreshingDeliveryStats: isValidating,
    errorDeliveryStats: error,
    refreshDeliveryStats: mutate
  }
}

/** @param body corpo da busca de encomendas; `null` não busca */
export const useServicesSearchParkEvoDeliveries = (body: SearchBody | null) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoDeliverySearchService(body, {
      onError: () => {},
      keepPreviousData: true
    })

  return {
    deliveries: data?.data ?? [],
    deliveriesInfo: data?.info,
    loadingDeliveries: isLoading,
    refreshingDeliveries: isValidating,
    errorDeliveries: !!error,
    refreshDeliveries: mutate
  }
}

/** @param body corpo da busca de eventos; `null` não busca */
export const useServicesSearchParkEvoEvents = (body: SearchBody | null) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoEventSearchService(body, {
      onError: () => {},
      keepPreviousData: true
    })

  return {
    events: data?.data ?? [],
    eventsInfo: data?.info,
    loadingEvents: isLoading,
    refreshingEvents: isValidating,
    errorEvents: !!error,
    refreshEvents: mutate
  }
}

/** @param serialNumber serial do Modulocker */
export const useServicesGetParkEvoDeviceQueues = (serialNumber?: string) => {
  const { data, isLoading, isValidating, error, mutate } =
    useGetParkEvoDeviceQueuesService(serialNumber, { onError: () => {} })

  return {
    queues: (data?.indicators ?? []).filter(
      (indicator) => indicator.source === 'ews033'
    ),
    loadingQueues: isLoading,
    refreshingQueues: isValidating,
    errorQueues: error,
    refreshQueues: mutate
  }
}

export const useServicesRunParkEvoQueueAction = () => {
  const { mutate, isLoading } = usePostPlatformActionService()

  return { runQueueAction: mutate, runningQueueAction: isLoading }
}

export const useServicesParkEvoRestoreDrivers = () => {
  const { mutate, isLoading } = usePostParkEvoDriverRestoreService()

  return { restoreDrivers: mutate, restoringDrivers: isLoading }
}

export const useServicesParkEvoCameraCheck = () => {
  const { mutate, data, isLoading, error } = usePostParkEvoCameraCheckService()

  return {
    checkCamera: mutate,
    cameraCheck: data as Awaited<ReturnType<typeof mutate>>,
    checkingCamera: isLoading,
    errorCameraCheck: error
  }
}

export const useServicesParkEvoCameraReset = () => {
  const { reset, isLoading } = useCameraReset()

  return { resetCamera: reset, resettingCamera: isLoading }
}

export const useServicesParkEvoNetworkDiagnostics = () => {
  const { mutate, data, isLoading } = usePostDeviceDiagnostics()

  return {
    diagnoseNetwork: mutate,
    networkSnapshot: data?.response?.snapshot,
    diagnosingNetwork: isLoading
  }
}

export const useServicesParkEvoDeviceSync = () => {
  const { mutate: syncResidents, isLoading: syncingResidents } =
    usePostParkEvoSyncResidentsService()
  const { mutate: fullResync, isLoading: resyncing } =
    usePostParkEvoFullResyncService()

  return { syncResidents, syncingResidents, fullResync, resyncing }
}

/** @param serialNumber serial do Modulocker; o cadastro traz módulos e boxes */
export const useServicesGetParkEvoModulocker = (serialNumber?: string) => {
  const { data, isLoading, isValidating, mutate } = useGetCondoModulockers(
    serialNumber ? { 'serialNumber[eq]': serialNumber } : undefined,
    { enabled: !!serialNumber }
  )

  return {
    modulocker: (data as { data?: ICondoModulockerResponse[] } | undefined)
      ?.data?.[0],
    loadingModulocker: isLoading,
    refreshingModulocker: isValidating,
    refreshModulocker: mutate
  }
}
