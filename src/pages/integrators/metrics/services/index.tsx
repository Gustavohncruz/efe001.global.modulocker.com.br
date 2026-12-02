import {
  useGetCondosWhatsappService,
  useGetIntegratorDeliveriesService,
  useGetIntegratorFailuresService,
  useGetIntegratorKpisService,
  useGetIntegratorTimelineService,
  useGetIntegratorsMetricsService,
  useGetNotificationDetailService
} from '@/services/integrators'
import type {
  DeliveryStatusFilter,
  FailureSource,
  IntegratorGranularity,
  IntegratorWindow
} from '@/pages/integrators/types'

export const useServicesGetIntegratorKpis = (window: IntegratorWindow) => {
  const { data, isLoading, isValidating } = useGetIntegratorKpisService(window)

  return {
    kpis: data?.data?.kpis,
    problemAgeMinutes: data?.data?.problemAgeMinutes,
    // O período medido e o de comparação vêm do backend: a tela nunca recalcula
    // a janela por conta própria.
    range: data?.data?.range,
    previousRange: data?.data?.previousRange,
    loadingKpis: isLoading || isValidating
  }
}

export const useServicesGetIntegratorsMetrics = (params: {
  window: IntegratorWindow
  page?: number
  limit?: number
}) => {
  const { data, isLoading, isValidating } =
    useGetIntegratorsMetricsService(params)

  return {
    partners: data?.data ?? [],
    partnersInfo: data?.info,
    loadingPartners: isLoading,
    refreshingPartners: isValidating
  }
}

export const useServicesGetIntegratorTimeline = (params: {
  window: IntegratorWindow
  granularity: IntegratorGranularity
}) => {
  const { data, isLoading, isValidating } =
    useGetIntegratorTimelineService(params)

  return {
    points: data?.data ?? [],
    loadingTimeline: isLoading || isValidating
  }
}

export const useServicesGetIntegratorDeliveries = (params: {
  window?: IntegratorWindow
  status?: DeliveryStatusFilter
  search?: string
  integratorId?: number
  /** Recortes de data aceitos pelo /deliveries, alternativos à janela. */
  date?: string
  from?: string
  to?: string
  page?: number
  limit?: number
}) => {
  const { data, isLoading, isValidating } =
    useGetIntegratorDeliveriesService(params)

  return {
    deliveries: data?.data ?? [],
    deliveriesInfo: data?.info,
    loadingDeliveries: isLoading,
    refreshingDeliveries: isValidating
  }
}

export const useServicesGetIntegratorFailures = (params: {
  window?: IntegratorWindow
  source?: FailureSource
  search?: string
  integratorId?: number
  /** Recorta por código HTTP exato (ex.: 500). */
  resCode?: number
  page?: number
  limit?: number
}) => {
  const { data, isLoading, isValidating } =
    useGetIntegratorFailuresService(params)

  return {
    failures: data?.data ?? [],
    failuresInfo: data?.info,
    loadingFailures: isLoading,
    refreshingFailures: isValidating
  }
}

export const useServicesGetCondosWhatsapp = (params: {
  search?: string
  activeOnly?: string
  page?: number
  limit?: number
}) => {
  const { data, isLoading, isValidating } = useGetCondosWhatsappService(params)

  return {
    condos: data?.data ?? [],
    condosInfo: data?.info,
    loadingCondos: isLoading,
    refreshingCondos: isValidating
  }
}

export const useServicesGetNotificationDetail = (uuid?: string) => {
  const { data, isLoading, isValidating } =
    useGetNotificationDetailService(uuid)

  return {
    notification: data?.data?.notification,
    attempts: data?.data?.attempts ?? [],
    loadingNotification: isLoading || isValidating
  }
}
