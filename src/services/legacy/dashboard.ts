import { useGet } from '@/hooks/useHttpRequest'
import type {
  ILegacyDashboardDeliveries,
  ILegacyDashboardHeatmap,
  ILegacyDashboardKpis,
  ILegacyDashboardKpisParams,
  ILegacyDashboardPickupTime,
  ILegacyDashboardSeries
} from '@/pages/legacy/types'
import type { CustomSWRConfiguration } from '@/types/common'

export const useGetLegacyDashboardKpisService = (
  { condoId, modulockerId, period }: ILegacyDashboardKpisParams,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/condo-admin/kpis',
      params: {
        condoId,
        ...(modulockerId && { modulockerId }),
        period
      }
    },
    undefined,
    { enabled: !!condoId, ...options }
  )

  return { data: data as ILegacyDashboardKpis | undefined, ...rest }
}

export const useGetLegacyDashboardDeliveriesService = (
  { condoId, modulockerId, period }: ILegacyDashboardKpisParams,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/condo-admin/kpis/deliveries',
      params: {
        condoId,
        ...(modulockerId && { modulockerId }),
        period
      }
    },
    undefined,
    { enabled: !!condoId, ...options }
  )

  return { data: data as ILegacyDashboardDeliveries | undefined, ...rest }
}

export const useGetLegacyDashboardSeriesService = (
  { condoId, modulockerId, period }: ILegacyDashboardKpisParams,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/condo-admin/kpis/series',
      params: {
        condoId,
        ...(modulockerId && { modulockerId }),
        period
      }
    },
    undefined,
    { enabled: !!condoId, ...options }
  )

  return { data: data as ILegacyDashboardSeries | undefined, ...rest }
}

export const useGetLegacyDashboardPickupTimeService = (
  { condoId, modulockerId, period }: ILegacyDashboardKpisParams,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/condo-admin/kpis/pickup-time',
      params: {
        condoId,
        ...(modulockerId && { modulockerId }),
        period
      }
    },
    undefined,
    { enabled: !!condoId, ...options }
  )

  return { data: data as ILegacyDashboardPickupTime | undefined, ...rest }
}

export const useGetLegacyDashboardHeatmapService = (
  { condoId, modulockerId, period }: ILegacyDashboardKpisParams,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/condo-admin/kpis/heatmap',
      params: {
        condoId,
        ...(modulockerId && { modulockerId }),
        period
      }
    },
    undefined,
    { enabled: !!condoId, ...options }
  )

  return { data: data as ILegacyDashboardHeatmap | undefined, ...rest }
}
