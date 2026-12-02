import { useMemo } from 'react'
import dayjs from 'dayjs'
import {
  useGetLegacyDashboardDeliveriesService,
  useGetLegacyDashboardHeatmapService,
  useGetLegacyDashboardKpisService,
  useGetLegacyDashboardPickupTimeService,
  useGetLegacyDashboardSeriesService
} from '@/services/legacy'
import {
  LEGACY_BOX_SIZES,
  type ILegacyDashboardKpisParams,
  type ILegacyDashboardModulocker,
  type LegacyDashboardChartView
} from '@/pages/legacy/types'
import type { CustomSWRConfiguration } from '@/types/common'

const OCCUPIED_BOX_STATUSES = ['2', '3']

export const useServicesGetLegacyDashboardKpis = (
  params: ILegacyDashboardKpisParams,
  options?: CustomSWRConfiguration
) => {
  const {
    data: kpis,
    mutate: getKpis,
    isLoading,
    isValidating
  } = useGetLegacyDashboardKpisService(params, options)

  const boxSizes = useMemo(
    () =>
      LEGACY_BOX_SIZES.map((label) => {
        const byStatus = kpis?.occupancy.bySize[label] ?? {}
        const total = Object.values(byStatus).reduce(
          (acc, value) => acc + value,
          0
        )
        const occupied = OCCUPIED_BOX_STATUSES.reduce(
          (acc, status) => acc + (byStatus[status] ?? 0),
          0
        )
        return { label, total, available: total - occupied }
      }),
    [kpis]
  )

  return {
    kpis,
    boxSizes,
    getKpis,
    loadingKpis: isLoading,
    refreshingKpis: isValidating
  }
}

export const useServicesGetLegacyDashboardDeliveries = (
  params: ILegacyDashboardKpisParams,
  options?: CustomSWRConfiguration
) => {
  const {
    data: deliveries,
    mutate: getDeliveries,
    isLoading,
    isValidating
  } = useGetLegacyDashboardDeliveriesService(params, options)

  return {
    deliveries,
    getDeliveries,
    loadingDeliveries: isLoading,
    refreshingDeliveries: isValidating
  }
}

export const useServicesGetLegacyDashboardModulockers = (
  { condoId, period }: ILegacyDashboardKpisParams,
  options?: CustomSWRConfiguration
) => {
  const { data, isLoading } = useGetLegacyDashboardKpisService(
    { condoId, period },
    options
  )

  const modulockerStatus = useMemo(
    () =>
      new Map<string, ILegacyDashboardModulocker>(
        (data?.perModulocker ?? []).flatMap((item) => [
          [item.modulockerId, item],
          [item.mlSN, item]
        ])
      ),
    [data]
  )

  return { modulockerStatus, loadingModulockerStatus: isLoading }
}

export const useServicesGetLegacyDashboardCharts = (
  params: ILegacyDashboardKpisParams,
  view: LegacyDashboardChartView
) => {
  const ready = !!params.condoId

  const series = useGetLegacyDashboardSeriesService(params, {
    enabled: ready && view === 'movement'
  })
  const pickupTime = useGetLegacyDashboardPickupTimeService(params, {
    enabled: ready && view === 'pickupTime'
  })
  const heatmap = useGetLegacyDashboardHeatmapService(params, {
    enabled: ready && view === 'heatmap'
  })

  const movement = useMemo(() => {
    const points = series.data?.points ?? []
    const hourly = series.data?.granularity === 'hour'
    return {
      labels: points.map(({ at }) => (hourly ? dayjs(at).format('HH[h]') : at)),
      series: [
        { name: 'Entregas', data: points.map(({ deliveries }) => deliveries) },
        { name: 'Retiradas', data: points.map(({ pickups }) => pickups) }
      ]
    }
  }, [series.data])

  const active = { movement: series, pickupTime, heatmap }[view]

  return {
    movement,
    pickupTime: pickupTime.data,
    heatmap: heatmap.data,
    getChart: active.mutate,
    loadingChart: active.isLoading,
    refreshingChart: active.isValidating
  }
}
