interface IModules {
  id: string
  createdAt: string
  code: string
  description: string
  isHmi: boolean
  address: number
  boxes: IBoxes[]
}

interface IBoxes {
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

export interface ISetsResponse {
  id: string
  code: string
  description: string
  modules: IModules[]
}

export type ModuleToSetPost = {
  address: number
  module: string
}

export interface ISetsToPost {
  description: string
  id?: string
  modules: ModuleToSetPost[]
}
