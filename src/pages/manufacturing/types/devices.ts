// Tipos/enums da seção "Fabricação → Dispositivos".
// Espelham os enums canônicos do backend ews023 (models/manufacturing/*).

// Placa física produzida — separado do tipo de device do OTA.
export const ManufacturedBoardType = {
  PIC12_DRIVER: 'PIC12_DRIVER',
  BRIDGE: 'BRIDGE',
  SENTINEL_CONTROLLER: 'SENTINEL_CONTROLLER',
  POWER_MODULE: 'POWER_MODULE',
  HMI_TABLET: 'HMI_TABLET',
  MONITOR_MODEM_AQUARIO: 'MONITOR_MODEM_AQUARIO'
} as const

export type ManufacturedBoardType =
  (typeof ManufacturedBoardType)[keyof typeof ManufacturedBoardType]

export const BOARD_TYPE_LABELS: Record<ManufacturedBoardType, string> = {
  [ManufacturedBoardType.PIC12_DRIVER]: 'Driver PIC12',
  [ManufacturedBoardType.BRIDGE]: 'Bridge',
  [ManufacturedBoardType.SENTINEL_CONTROLLER]: 'Controladora Sentinel',
  [ManufacturedBoardType.POWER_MODULE]: 'Módulo de Potência',
  [ManufacturedBoardType.HMI_TABLET]: 'Tablet HMI',
  [ManufacturedBoardType.MONITOR_MODEM_AQUARIO]: 'Monitor-Modem-Aquario'
}

export const boardTypeLabel = (type?: string | null): string =>
  type ? (BOARD_TYPE_LABELS[type as ManufacturedBoardType] ?? type) : '—'

// Estado de gravação/provisionamento de um dispositivo fabricado.
export const ManufacturedFlashState = {
  PENDING: 'PENDING',
  PROGRAMMED: 'PROGRAMMED',
  PROVISIONED: 'PROVISIONED',
  FAILED: 'FAILED'
} as const

export type ManufacturedFlashState =
  (typeof ManufacturedFlashState)[keyof typeof ManufacturedFlashState]

export const FLASH_STATE_LABELS: Record<ManufacturedFlashState, string> = {
  [ManufacturedFlashState.PENDING]: 'Pendente',
  [ManufacturedFlashState.PROGRAMMED]: 'Gravado',
  [ManufacturedFlashState.PROVISIONED]: 'Provisionado',
  [ManufacturedFlashState.FAILED]: 'Falhou'
}

export const flashStateLabel = (state?: string | null): string =>
  state ? (FLASH_STATE_LABELS[state as ManufacturedFlashState] ?? state) : '—'

// Dispositivo fabricado — espelha ManufacturedDeviceEntity.serialize() do ews023.
export interface IManufacturedDevice {
  id: string
  createdAt: string
  updatedAt?: string
  state?: string
  serial: string
  boardType: ManufacturedBoardType
  pcbModel: string | null
  operator: string
  firmwareVersion: string | null
  identity: Record<string, unknown> | null
  qrBase64: string
  flashState: ManufacturedFlashState
  programmedAt: string | null
  provisionedAt: string | null
  batchId: string
}

// Corpo de PATCH /manufactured-devices/:id/flash-state (UpdateFlashStateDTO).
export interface UpdateFlashStatePayload {
  flashState: ManufacturedFlashState
}
