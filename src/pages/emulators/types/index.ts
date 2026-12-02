export const EmulatorKind = {
  modulockerEvo: 'mlCondoEvo',
  modulockerLegacy: 'mlCondoLegacy',
  modulockerGuardaVolumes: 'mlgvsw',
  modulockerSelfStorage: 'mlSelfStorage'
} as const

export type EmulatorKind = (typeof EmulatorKind)[keyof typeof EmulatorKind]

const KINDS_WITHOUT_CAMERA: string[] = [
  EmulatorKind.modulockerGuardaVolumes,
  EmulatorKind.modulockerSelfStorage
]

/**
 * @param kind produto da instância
 * @returns se o emulador do produto expõe o canal de câmera; os apps do
 * Guarda-Volumes e do Self Storage não leem QR code
 */
export const emulatorHasCamera = (kind?: string | null): boolean =>
  !KINDS_WITHOUT_CAMERA.includes(kind ?? '')

export const EmulatorRuntime = {
  starting: 'starting',
  running: 'running',
  stopped: 'stopped',
  error: 'error'
} as const

export type EmulatorRuntime =
  (typeof EmulatorRuntime)[keyof typeof EmulatorRuntime]

export const EmulatorChannel = {
  screen: 'tela',
  camera: 'camera'
} as const

export type EmulatorChannel =
  (typeof EmulatorChannel)[keyof typeof EmulatorChannel]

export interface IEmulatorInstance {
  id: string
  name: string
  kind: string
  status: string
  runtime: EmulatorRuntime
  createdById: string | null
  createdByName: string | null
  createdAt: string
}

export interface IEmulatorAccess {
  ticket: string
  expiresInS: number
}

const RUNTIME_LABELS: Record<EmulatorRuntime, string> = {
  [EmulatorRuntime.starting]: 'Subindo',
  [EmulatorRuntime.running]: 'No ar',
  [EmulatorRuntime.stopped]: 'Parado',
  [EmulatorRuntime.error]: 'Erro'
}

/**
 * @param runtime estado observado da instância
 * @returns rótulo em pt-BR; estado desconhecido volta como veio
 */
export const emulatorRuntimeLabel = (runtime?: string | null): string =>
  RUNTIME_LABELS[runtime as EmulatorRuntime] ?? runtime ?? '—'

export interface EmulatorInstanceActions {
  canOpen: boolean
  canStart: boolean
  canStop: boolean
}

/**
 * @param runtime estado observado da instância
 * @returns o que a linha oferece além de excluir, que vale em qualquer estado
 */
export const emulatorInstanceActions = (
  runtime?: string | null
): EmulatorInstanceActions => ({
  canOpen: runtime === EmulatorRuntime.running,
  canStart: runtime === EmulatorRuntime.stopped,
  canStop:
    runtime === EmulatorRuntime.running || runtime === EmulatorRuntime.starting
})
