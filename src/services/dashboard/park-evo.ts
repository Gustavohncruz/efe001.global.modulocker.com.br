import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  BatteryTestPoint,
  ParkBrokerSeries,
  ParkKeepaliveHealth,
  ParkKeepaliveSeries,
  ConnectionDropStats,
  EventIndicators,
  ParkConnectionHistory,
  ParkDeviceDetail,
  ParkDeviceList,
  ParkMetricSeries,
  ParkSnapshot,
  SimChips,
  SimConsumptionSeries,
  SimSyncSummary
} from '@/pages/dashboard/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/stats'

export const useGetParkEvoSnapshotService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: `${BASE}/park` }, undefined, options)

  return { data: data as ParkSnapshot, ...rest }
}

export const useGetParkEvoDevicesService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: `${BASE}/devices` }, undefined, options)

  return { data: data as ParkDeviceList, ...rest }
}

/**
 * @param days janela das quedas; o backend limita a 90 dias
 */
export const useGetParkEvoDropsService = (
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/connection-drops`, params: { days } },
    undefined,
    options
  )

  return { data: data as ConnectionDropStats, ...rest }
}

/**
 * @param days janela dos indicadores de evento; o backend limita a 90 dias
 */
export const useGetParkEvoEventsService = (
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/events`, params: { days } },
    undefined,
    options
  )

  return { data: data as EventIndicators, ...rest }
}

export const useGetParkEvoBatteryService = (
  serialNumber?: string,
  days = 30,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/devices/${encodeURIComponent(serialNumber ?? '')}/battery`,
      params: { days }
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: (data ?? []) as BatteryTestPoint[], ...rest }
}

/**
 * @param days janela do resumo; o backend limita a 90 dias
 */
export const useGetParkEvoDeviceService = (
  serialNumber?: string,
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/devices/${encodeURIComponent(serialNumber ?? '')}`,
      params: { days }
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as ParkDeviceDetail, ...rest }
}

/**
 * @param days janela da série; o backend limita a 90 dias
 */
export const useGetParkEvoHistoryService = (
  serialNumber?: string,
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/devices/${encodeURIComponent(serialNumber ?? '')}/history`,
      params: { days }
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as ParkMetricSeries, ...rest }
}

/**
 * @param days janela do histórico; o backend limita a 90 dias
 * @returns só as mudanças de estado, não uma amostra por tick
 */
export const useGetParkEvoConnectionsService = (
  serialNumber?: string,
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/devices/${encodeURIComponent(serialNumber ?? '')}/connections`,
      params: { days }
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as ParkConnectionHistory, ...rest }
}

/**
 * @param days janela da série; o backend limita a 90 dias
 */
export const useGetParkEvoBrokerSeriesService = (
  serialNumber: string,
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/devices/${encodeURIComponent(serialNumber)}/broker-connection`, params: { days } },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as ParkBrokerSeries, ...rest }
}

/**
 * @param days janela da série; o backend limita a 90 dias
 */
export const useGetParkEvoKeepaliveSeriesService = (
  serialNumber: string,
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/devices/${encodeURIComponent(serialNumber)}/keepalive`, params: { days } },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as ParkKeepaliveSeries, ...rest }
}

/**
 * @param days janela da série; o backend limita a 90 dias
 */
export const useGetParkEvoSimHistoryService = (
  serialNumber?: string,
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/devices/${encodeURIComponent(serialNumber ?? '')}/sim-history`,
      params: { days }
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as SimConsumptionSeries, ...rest }
}

export const useGetParkEvoKeepaliveHealthService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/keepalive-health` },
    undefined,
    options
  )

  return { data: data as ParkKeepaliveHealth, ...rest }
}

/** Consumo chip a chip, com o limite de saldo aplicado pelo ambiente. */
export const useGetParkEvoSimService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet({ url: `${BASE}/sim` }, undefined, options)

  return { data: data as SimChips, ...rest }
}

/**
 * Coleta sob demanda na V.eye — usada depois de cadastrar um chip, para não
 * esperar o próximo ciclo do watchman.
 */
export const usePostParkEvoSimSyncService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/sim/sync`, 'POST')

  const postSimSync = async () => (await mutate({ data: {} })) as SimSyncSummary

  return { mutate: postSimSync, ...rest }
}
