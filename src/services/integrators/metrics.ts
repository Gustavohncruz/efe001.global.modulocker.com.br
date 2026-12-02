import { useGet } from '@/hooks/useHttpRequest'
import type {
  ICondoWhatsappRow,
  IDeliveryRow,
  IFailureRow,
  IIntegratorKpis,
  IIntegratorSummary,
  INotificationDetail,
  ITimelinePoint,
  DeliveryStatusFilter,
  FailureSource,
  IntegratorGranularity,
  IntegratorWindow
} from '@/pages/integrators/types'
import type { CustomSWRConfiguration, PaginationInfo } from '@/types/common'

/** Prefixo do painel de métricas no gateway (serviço ews015). */
const BASE = '/integrator/metrics'

/**
 * KPIs do painel. É a **única** fonte dos indicadores do dashboard: os tiles do
 * grupo Integradores no Status do Parque saem todos daqui, numa chamada só.
 */
export const useGetIntegratorKpisService = (
  window: IntegratorWindow,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/kpis`, params: { window } },
    undefined,
    options
  )

  return { data: data as { data: IIntegratorKpis } | undefined, ...rest }
}

/** Uma linha por parceiro, com os dois sentidos (callbacks e API) juntos. */
export const useGetIntegratorsMetricsService = (
  params: { window: IntegratorWindow; page?: number; limit?: number },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/integrators`, params },
    undefined,
    options
  )

  return {
    data: data as
      | { data: IIntegratorSummary[]; info: PaginationInfo }
      | undefined,
    ...rest
  }
}

export const useGetIntegratorTimelineService = (
  params: { window: IntegratorWindow; granularity: IntegratorGranularity },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/timeline`, params },
    undefined,
    options
  )

  return {
    data: data as
      | { granularity: string; window: string; data: ITimelinePoint[] }
      | undefined,
    ...rest
  }
}

/**
 * Entregas — e também os registros problemáticos e a busca do rastro.
 *
 * `status=problem` (ou um tipo específico) recorta o que está quebrado;
 * `search` aceita UUID exato ou texto de condomínio/destinatário. Sempre mandar
 * `window` junto da busca textual: sem janela a varredura é a tabela inteira.
 */
export const useGetIntegratorDeliveriesService = (
  params: {
    window?: IntegratorWindow
    status?: DeliveryStatusFilter
    search?: string
    integratorId?: number
    date?: string
    from?: string
    to?: string
    page?: number
    limit?: number
  },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/deliveries`, params },
    undefined,
    options
  )

  return {
    data: data as { data: IDeliveryRow[]; info: PaginationInfo } | undefined,
    ...rest
  }
}

/**
 * Falhas. `source=outbound` são callbacks recusados pelo parceiro; `inbound`
 * são requisições dele que a nossa API recusou; `all` mistura as duas.
 */
export const useGetIntegratorFailuresService = (
  params: {
    window?: IntegratorWindow
    source?: FailureSource
    search?: string
    integratorId?: number
    resCode?: number
    page?: number
    limit?: number
  },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/failures`, params },
    undefined,
    options
  )

  return {
    data: data as { data: IFailureRow[]; info: PaginationInfo } | undefined,
    ...rest
  }
}

export const useGetCondosWhatsappService = (
  params: {
    search?: string
    activeOnly?: string
    page?: number
    limit?: number
  },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/condos-whatsapp`, params },
    undefined,
    options
  )

  return {
    data: data as
      | { data: ICondoWhatsappRow[]; info: PaginationInfo }
      | undefined,
    ...rest
  }
}

/** Rastro completo de uma notificação: tbl_008 + todas as tentativas de tbl_011. */
export const useGetNotificationDetailService = (
  uuid?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/notifications/${uuid}/detail` },
    undefined,
    { ...options, enabled: !!uuid && (options?.enabled ?? true) }
  )

  return { data: data as { data: INotificationDetail } | undefined, ...rest }
}
