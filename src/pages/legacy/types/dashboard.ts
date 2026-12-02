export type LegacyDashboardPeriod = '24h' | '7d' | '15d' | '30d'

export const LEGACY_DASHBOARD_PERIODS: readonly LegacyDashboardPeriod[] = [
  '24h',
  '7d',
  '15d',
  '30d'
]

export type LegacyBoxSize = 'P' | 'M' | 'G' | 'GG' | 'XG'

export const LEGACY_TRANSACTION_STATE_LABELS: Record<string, string> = {
  '0': 'Aguardando retirada',
  '1': 'Liberada para retirada',
  '2': 'Retirada pelo usuário',
  '3': 'Apresentada após a validade',
  '4': 'Expirada',
  '5': 'Finalizada',
  '6': 'Cancelada',
  '7': 'Aguardando resolução da porta',
  '8': 'Aprovação pendente com box aberto',
  '9': 'Cancelada pelo app',
  '10': 'Concluída pelo app',
  '11': 'Aguardando abertura da porta',
  '12': 'Cancelada pelo backoffice',
  '13': 'Coletada',
  '14': 'Renovação em andamento',
  '15': 'Concluindo',
  '16': 'Cancelando'
}

export const LEGACY_BOX_SIZES: readonly LegacyBoxSize[] = [
  'P',
  'M',
  'G',
  'GG',
  'XG'
]

export interface ILegacyDashboardKpisParams {
  condoId?: string
  modulockerId?: string
  period: LegacyDashboardPeriod
}

export interface ILegacyDashboardSeriesItem {
  day: string
  deliveries: number
  pickups: number
}

export interface ILegacyDashboardModulocker {
  modulockerId: string
  condoId: string
  mlSN: string
  description: string
  condoDescription: string
  online: boolean
  lastKeepAlive: string | null
  awaitingPickup: number
  occupancyAt: string | null
}

export interface ILegacyDashboardKpis {
  period: LegacyDashboardPeriod
  computedAt: string
  modulockers: {
    total: number
    online: number
    offline: number
  }
  condos: number
  activeUsers: number
  deliveries: {
    today: number
    last7Days: number
    last30Days: number
    inPeriod: number
  }
  pickups: {
    today: number
    last7Days: number
    last30Days: number
    inPeriod: number
    averageMinutes: number | null
  }
  series: ILegacyDashboardSeriesItem[]
  awaitingPickup: {
    total: number
    expired: number
    byState: Record<string, number>
  }
  notDeposited: {
    total: number
    byState: Record<string, number>
  }
  canceledLast30Days: number
  canceledInPeriod: number
  boxes: {
    total: number
    bySize: Partial<Record<LegacyBoxSize, number>>
  }
  occupancy: {
    modulockersWithReading: number
    oldestReadingAt: string | null
    newestReadingAt: string | null
    boxesRead: number
    occupied: number
    rate: number
    byStatus: Record<string, number>
    bySize: Partial<Record<LegacyBoxSize, Record<string, number>>>
  }
  perModulocker: ILegacyDashboardModulocker[]
}

export interface ILegacyDashboardRate {
  total: number
  rate: number
}

export interface ILegacyDashboardCancelOrigin {
  state: number
  label: string
  total: number
}

export interface ILegacyDashboardDeliveriesCounters {
  delivered: number
  picked: number
  collected: number
  canceled: number
}

export interface ILegacyDashboardDeliveries {
  period: LegacyDashboardPeriod
  computedAt: string
  delivered: number
  closed: number
  picked: ILegacyDashboardRate
  collected: ILegacyDashboardRate
  canceled: ILegacyDashboardRate & {
    byOrigin: ILegacyDashboardCancelOrigin[]
  }
  expiredNow: ILegacyDashboardRate
  doorOpenNow: ILegacyDashboardRate
  previousPeriod: ILegacyDashboardDeliveriesCounters
  change: ILegacyDashboardDeliveriesCounters
}

export type LegacyDashboardChartView = 'movement' | 'pickupTime' | 'heatmap'

export interface ILegacyDashboardSeriesPoint {
  at: string
  deliveries: number
  pickups: number
}

export interface ILegacyDashboardSeries {
  period: LegacyDashboardPeriod
  computedAt: string
  granularity: 'day' | 'hour'
  points: ILegacyDashboardSeriesPoint[]
}

export interface ILegacyDashboardPickupTimeBin {
  fromMinutes: number
  toMinutes: number | null
  total: number
}

export interface ILegacyDashboardPickupTime {
  period: LegacyDashboardPeriod
  computedAt: string
  count: number
  averageMinutes: number | null
  medianMinutesUpTo: number | null
  p90MinutesUpTo: number | null
  bins: ILegacyDashboardPickupTimeBin[]
}

export interface ILegacyDashboardHeatmapCell {
  weekday: string
  hour: number
  deliveries: number
  pickups: number
}

export interface ILegacyDashboardHeatmap {
  period: LegacyDashboardPeriod
  computedAt: string
  cells: ILegacyDashboardHeatmapCell[]
}
