/* eslint-disable @typescript-eslint/no-explicit-any */

export interface ParkStatusItem {
  type: string
  timestamp: string
  sumary: {
    affectedCount: number
    totalDevices: number
    deviceIds: string[] | undefined
  }
  details: any
}

export type ParkStatusContextValue = {
  data: ParkStatusItem[]
  setData: (data: ParkStatusItem[]) => void
}

export interface IParkStatusResponse {
  dataType: string
  dataValue: any
}

export interface IComteleResponse {
  success: boolean
  object: number
  message: string | null
}
