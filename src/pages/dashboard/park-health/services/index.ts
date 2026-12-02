import { useGet } from '@/hooks/useHttpRequest'
import { useGetIntegratorKpisService } from '@/services/integrators'
import { useGetWppKpisService } from '@/services/whatsapp'
import type { IntegratorWindow } from '@/pages/integrators/types'
import type { WppKpiWindow } from '@/pages/whatsapp/types'
import type {
  ParkHealthDevice,
  ParkHealthSummary,
  ParkInventoryItem,
  ParkIssueType,
  PollingHistory
} from '../types'

const REFRESH_INTERVAL_MS = 60_000

export const useGetParkHealth = () => {
  const { data, ...rest } = useGet({ url: '/parkhealth/summary' })

  return { data: data as ParkHealthSummary | undefined, ...rest }
}

export const useGetParkIssues = (tipo: ParkIssueType, enabled: boolean) => {
  const { data, ...rest } = useGet(
    { url: `/parkhealth/issues/${tipo}` },
    undefined,
    { enabled }
  )

  return { data: (data ?? []) as ParkHealthDevice[], ...rest }
}

export const useGetParkDevices = (enabled = true) => {
  const { data, ...rest } = useGet({ url: '/parkhealth/devices' }, undefined, {
    enabled
  })

  return { data: (data ?? []) as ParkHealthDevice[], ...rest }
}

export const useGetParkByVersion = (versao: string | undefined) => {
  const { data, ...rest } = useGet(
    { url: `/parkhealth/versions/${encodeURIComponent(versao ?? '')}` },
    undefined,
    { enabled: !!versao }
  )

  return { data: (data ?? []) as ParkHealthDevice[], ...rest }
}

export const useGetParkInventory = (enabled = true) => {
  const { data, ...rest } = useGet(
    { url: '/parkhealth/inventory' },
    undefined,
    { enabled }
  )

  return { data: (data ?? []) as ParkInventoryItem[], ...rest }
}

export const useGetPollingHistory = (
  serialNumber: string | undefined,
  horas: number
) => {
  const { data, ...rest } = useGet(
    { url: `/parkhealth/polling/${serialNumber}`, params: { horas } },
    undefined,
    { enabled: !!serialNumber }
  )

  return { data: data as PollingHistory | undefined, ...rest }
}

export const useGetIntegratorKpis = (window: IntegratorWindow) => {
  const { data, isLoading, error } = useGetIntegratorKpisService(window, {
    refreshInterval: REFRESH_INTERVAL_MS,
    onError: () => {}
  })

  return {
    kpis: data?.data?.kpis,
    problemAgeMinutes: data?.data?.problemAgeMinutes,
    loadingIntegratorKpis: isLoading,
    integratorKpisError: error
  }
}

export const useGetWppKpis = (window: WppKpiWindow) => {
  const { data, isLoading, error } = useGetWppKpisService(window, {
    refreshInterval: REFRESH_INTERVAL_MS,
    onError: () => {}
  })

  return {
    kpis: data?.data?.kpis,
    freshness: data?.data?.freshness,
    breakdown: data?.data?.breakdown,
    loadingWppKpis: isLoading,
    wppKpisError: error
  }
}
