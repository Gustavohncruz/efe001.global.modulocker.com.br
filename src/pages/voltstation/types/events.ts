/* eslint-disable @typescript-eslint/no-explicit-any */

export type VoltsEventType =
  | 'PowerUp'
  | 'UpdateAppStart'
  | 'UpdateAppDownload'
  | 'UpdateAppError'
  | 'UpdateAppSuccess'
  | 'ChargeSessionStarted'
  | 'ChargeSessionFinished'
  | 'DoorOpenned'
  | 'ErrorOnDoorOpen'
  | 'DoorLeftOpen'
  | 'DoorClosedAfterLeftOpen'
  | 'OperationLocked'
  | 'OperationUnlocked'
  | 'MediaChanged'
  | 'AppReset'
  | 'LinuxReset'
  | 'OpenMenu'

export interface IVoltsEventDevice {
  id?: string
  serialNumber: string
  code?: string
  description: string
  activeted?: boolean
  disabled?: boolean
  vsc?: string
}

export interface IVoltsEventsResponse {
  id: string
  createdAt: string
  ocurredAt: string
  event: VoltsEventType
  args: Record<string, any>
  voltstations: IVoltsEventDevice
}
