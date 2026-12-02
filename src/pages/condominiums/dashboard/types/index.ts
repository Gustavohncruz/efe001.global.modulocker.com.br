/* Tipos das estatísticas de encomendas exibidas no dashboard — portados do
   legado (endpoint /delivery/stats). */

export type TransactionIntervals = '24h' | '7d' | '14d' | '21d' | '30d'

/** Contagens por tamanho de box (P/M/G/GG/XG). */
export interface IBoxSizeCount {
  p: number
  m: number
  g: number
  gg: number
  xg: number
}

export interface ITransactionStats {
  summary: {
    created: number
    picked: number
    collected: number
    canceled: number
    failed: number
    doorOpenFailure: number
    tampered: number
    expired: number
    notifyFailed: number
    waitingPickup: number
    pickedToday: number
    deliveryDoorMedianSec: number
    pickupDoorMedianSec: number
    dwellMedianSec: number
    dwellMinSec: number
    dwellMaxSec: number
  }
  series: {
    bucketSize: string
    labels: string[]
    created: number[]
    picked: number[]
    collected: number[]
    canceled: number[]
    failed: number[]
    deliveryDoorMedianSec: (number | null)[]
    pickupDoorMedianSec: (number | null)[]
    dwellMedianSec: (number | null)[]
  }
  occupancy: {
    total: IBoxSizeCount
    available: IBoxSizeCount
    inUse: IBoxSizeCount
    rate: IBoxSizeCount & { overall: number }
  }
}
