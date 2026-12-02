export interface IVoltsActionSerial {
  serialNumber: string
}

export interface IVoltsBoxStatus {
  boxTag: number
  doorIsOpen: boolean
  hasPhone?: boolean
  password?: string
  status: string
}

export interface IVoltsDeviceStatusResponse {
  action: string
  at: string
  result: string
  data: {
    result: string
    values: {
      boxes: IVoltsBoxStatus[]
      connectionType: string
      gateway: string
      ipAddress: string
      networkMask: string
      serialNumber: string
      signalStrength: number
      ssid: string
      version: string
      wifiPassword?: string
    }
  }
}
