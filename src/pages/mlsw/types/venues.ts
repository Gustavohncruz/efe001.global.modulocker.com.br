import type { PaginationInfo } from '@/types/common'
import type { IMlswSetting } from './modulockers'

/** Um ponto da série diária; dias sem reserva não vêm do servidor. */
export interface IVenueSeriesPoint {
  day: string
  rents: number
}

/** A linha do local, já com as métricas que o card mostra. */
export interface IMlswVenueCard {
  id: string
  name: string
  location: string | null
  devicesNow: number
  devicesEver: number
  lastArrivalAt: string | null
  rents: number
  users: number
  activeDays: number
  firstRentAt: string | null
  lastRentAt: string | null
  series: IVenueSeriesPoint[]
}

export interface IMlswVenueCardListResponse {
  data: IMlswVenueCard[]
  info: PaginationInfo
}

export interface IVenueDeviceNow {
  serialNumber: string
  description?: string | null
  arrivedAt: string
}

export interface IVenueDevicePast {
  serialNumber: string
  description?: string | null
  arrivedAt: string
  leftAt: string | null
  usage?: { rents: number; boxes: number; users: number; open: number }
}

export interface IMlswVenueOverview {
  venue: { id: string; name: string; location: string | null }
  metrics: {
    rents: number
    users: number
    activeDays: number
    firstRentAt: string | null
    lastRentAt: string | null
    devicesNow: number
    devicesEver: number
  }
  devices: IVenueDeviceNow[]
  past: IVenueDevicePast[]
  series: IVenueSeriesPoint[]
}

/** Uma setting da instalação: as chaves que o evento define para os equipamentos dele */
export type IMlswVenueSetting = Omit<IMlswSetting, 'isSecret' | 'lockedByVenue'>

/** Resultado do script de validação para uma entrada de exemplo */
export interface IMlswValidatorTestResult {
  input: string
  accepted: boolean
  errorKind: 'exception' | 'timeout' | 'not_boolean' | null
  errorMessage: string | null
  debug: string[]
  ms: number
}

export interface IMlswValidatorTestPayload {
  script: string
  inputs: string[]
  digits?: number
  documentName?: string
}
