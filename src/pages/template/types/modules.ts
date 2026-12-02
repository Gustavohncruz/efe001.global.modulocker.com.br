export interface IBoxResponse {
  tag: number
  size: string
  isThermal: boolean
  isHandi: boolean
  isRegularReservable: boolean
  slot: number
  graphSlot: number
  isTamper: boolean
  isReserved: boolean
}

export interface IModulesResponse {
  id: string
  createdAt: string
  code: string
  description: string
  isHmi: boolean
  boxes: IBoxResponse[]
}

export type BoxSize =
  | 'P'
  | 'M'
  | 'G'
  | 'GG'
  | 'XG'
  | 'MT'
  | 'Control'
  | 'empty'
  | 'merged'

export type Box = {
  key: number
  value: string
}

export type ModuleInitialValues = {
  description: string
  1: BoxSize
  2: BoxSize
  3: BoxSize
  4: BoxSize
  5: BoxSize
  6: BoxSize
  7: BoxSize
  8: BoxSize
  9: BoxSize
  10: BoxSize
  11: BoxSize
  12: BoxSize
  13: BoxSize
  14: BoxSize
  15: BoxSize
  16: BoxSize
  17: BoxSize
  18: BoxSize
  19: BoxSize
  20: BoxSize
  21: BoxSize
  22: BoxSize
  23: BoxSize
  24: BoxSize
  25: BoxSize
  26: BoxSize
  27: BoxSize
  28: BoxSize
}

export type BoxList = {
  tag: number
  size: string
  isFood?: boolean
  isThermal: boolean
  isHandi: boolean
  isRegularReservable: boolean
  slot: number
  graphSlot: number
  isTamper: boolean
  isReserved?: boolean
}

