/* eslint-disable @typescript-eslint/no-explicit-any */

export interface IInstabilityResult {
  serialNumber: string
  total: string
  id: string
  updatedAt: string
  mlId: string
  mlSerialNumber: string
  description: string
  rabbitSynched: boolean
  rabbitPwd: string
  connIgnore: boolean
  simCardLinha?: any
  simCardTechnology?: any
  carrier?: any
  lastSimCardReset?: any
}

export interface INetworkInstabilityResponse {
  size: number
  result: IInstabilityResult[]
}