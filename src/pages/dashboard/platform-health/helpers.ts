import type {
  IndicatorSeverity,
  IndicatorSource
} from '@/pages/dashboard/types'
import type { KpiTone } from '@/pages/dashboard/components'

export const severityTone: Record<IndicatorSeverity, KpiTone> = {
  critico: 'critico',
  atencao: 'atencao',
  informativo: 'neutro'
}

export const sourceLabel: Record<IndicatorSource, string> = {
  ews006: 'Encomendas',
  ews033: 'Dispositivos',
  ews003: 'Notificações'
}

export const areaLabel: Record<string, string> = {
  'delivery-fsm': 'Encomendas',
  'device-outbox': 'Envio aos dispositivos',
  'device-inbox': 'Recebimento dos dispositivos',
  notification: 'Notificações'
}

/**
 * @param total contagem do indicador; `null` quando a origem não apurou
 * @returns o número em pt-BR, ou `-` quando indisponível
 */
export const formatTotal = (total: number | null): string =>
  total === null ? '-' : total.toLocaleString('pt-BR')
