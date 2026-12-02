export interface IEventsResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  at: string
  event: string
  args: Record<string, unknown>
  device: {
    deviceSerialNumber: string
    description: string
    condominiumName?: string
  }
  eventLabel: string
  /** Nome do condomínio (hidratado via device.mlGroup.ownerDescription). */
  condominiumName?: string
  /** Nome/local do modulocker (= device.description). */
  modulockerName?: string
}

export type EventExportType = 'xlsx' | 'csv' | 'pdf'
