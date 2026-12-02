export interface IListProcedureResponse {
  code: string
  procedure: string
  response: {
    procedures: string[]
  }
}

export interface IMaintenanceTicketsPayload {
  serialNumber: string
  userId: string
  name: string
  phone: string
}

export interface IMaintenanceTicketViewerResponse {
  qrcode: string
}

export interface IProcedureCommand {
  serialNumber: string
  procedure: string
  body: object
}

export interface IMqttProcedureResponse {
  code: string
  procedure: string
}

export interface INetworkLogRead {
  id: string
  idx: string
  createdAt: string
  updatedAt: string
  state: number
  connectionType: number
  ip: string
  mac: string
  downloadSpeed: string
  uploadSpeed: string
  interfaceName: string
  pingLatencyMs: string
  serialNumber: string
}

export interface INetworkLogResponse {
  limit: number
  offset: number
  serialNumber: string
  data: INetworkLogRead[]
  dataSize: number
}

export interface IExecSqlCommand {
  serialNumber: string
  query: string
}

export interface IExecSqlResponse extends IMqttProcedureResponse {
  response: {
    count: number
    rows: Record<string, unknown>[]
  }
  message: string[]
  error: string
  statusCode: number
}

export interface INetworkDiagnosticsResponse extends IMqttProcedureResponse {
  response: {
    brokerEvents: {
      isConnected: boolean
      message: string
      timestamp: string
    }[]
    brokerEventsCount: number
    snapshot: {
      connectionType: string
      deviceIp: string
      deviceMac: string
      downloadSpeedKbps: number
      interfaceName: string
      lastDownloadTest: string
      lastUpdate: string
      lastUploadTest: string
      pingLatencyMs: number
      uploadSpeedKbps: number
    }
    transitions: []
    transitionsCount: number
  }
}

export interface ISerialNumberPayload {
  serialNumber: string
}

export interface IDeviceSyslogResponse {
  data: string[]
}

export interface ICommandProcedure {
  code: string
  procedure: string
}

export interface ICommandReadMessage extends ICommandProcedure {
  response: {
    messages: {
      message: string
      type: string
      vars: string[]
    }[]
  }
}

export interface IDeviceWriteMessage {
  serialNumber: string
  messages: { type: string; message: string }[]
}

export interface ICommandWriteMessage extends ICommandProcedure {
  response: {
    updated: string[]
  }
}

export interface IDevicePowerInfo {
  serialNumber: string
  offset: number
  limit: number
}

export interface ICommandsPowerInfo extends ICommandProcedure {
  response: {
    data: {
      acConnected: boolean
      acLineDetected: boolean
      batteryConnected: boolean
      batteryMv: number
      chargeMa: number
      chargerState: string
      dischargeMa: number
      inputs: number
      outputs: number
      pgBatt: boolean
      pgBcv15v: boolean
      timestamp: string
      usbPwrFault: boolean
    }[]
  }
}

export interface IDevicePowerCommand {
  serialNumber: string
  commands: { output: string; mode: string; args?: unknown[] }[]
}

export interface ICommandsPowerCommand extends ICommandProcedure {
  response: {
    accepted: number
  }
}

export interface IDeviceShellCommand {
  serialNumber: string
  command: string
}

export interface ICommandsShellCommand extends ICommandProcedure {
  response: {
    code: string
    durationMs: number
    exitCode: number
    stderr: string
    stdout: string
  }
}

export interface IListLogTags extends ICommandProcedure {
  response: {
    available: string[]
    enabled: string[]
  }
}

export interface IEnableLogTagPayload {
  serialNumber: string
  enabled: string[]
}

export interface IEnabledTagsResponse extends ICommandProcedure {
  response: {
    enabled: string[]
  }
}

export interface IDeviceRestorePayload {
  serialNumber: string
  fileId: string
}

export type IDeviceRestoreResponse = ICommandProcedure

export interface IDeviceUploadPayload {
  serialNumber: string
  type: DeviceAssetFileType[]
  description: string
}

export interface IDeviceUploadForm {
  type: DeviceAssetFileType[]
  description: string
}

export const DeviceAssetFileType = {
  database: 'database',
  config: 'config',
  board: 'board'
} as const

export type DeviceAssetFileType =
  (typeof DeviceAssetFileType)[keyof typeof DeviceAssetFileType]

export type EntityLifeState = 0 | 1 | 2 | 3

export interface DeviceAssetFile {
  id: string
  idx: string
  createdAt: string
  updatedAt: string
  state: EntityLifeState
  types: DeviceAssetFileType[]
  fileName: string
  description: string | null
  bucketKey: string
  fileSize: string
  mimeType: string | null
}

export interface DeviceAssetListResponse {
  serialNumber: string
  type?: DeviceAssetFileType
  limit: number
  offset: number
  data: DeviceAssetFile[]
  dataSize: number
}

export interface IOfflineAccessPayload {
  modulockerId: string
  token: string
}

export interface IOfflineAccessResponse extends IOfflineAccessPayload {
  counterToken: string
}

export interface ICorreiosCredentialResponse {
  matricula: string
  senha: string
  date: string
}

/**
 * Frame de tela do device (Argus) retornado pelo backend. Espelha o shape
 * gravado no Redis pelo ews033 (ArgusFrame).
 */
export interface IArgusFrame {
  format: string // "jpeg"
  w: number // largura em pixels do frame já escalado
  h: number // altura em pixels do frame já escalado
  seq: number // contador monotônico do device
  image: string // JPEG em base64 (sem prefixo data-uri)
  receivedAt: number // epoch ms em que o backend recebeu o frame
}

/** Resposta do GET /argus/frame/:serialNumber. */
export interface IArgusFrameResponse {
  frame: IArgusFrame | null
}

/**
 * Onde e com que credencial assistir a câmera ao vivo (Watch). O vídeo vem do
 * relay de mídia por HLS; a credencial vale só para essa câmera e expira junto
 * com o prazo.
 */
export interface IWatchView {
  sessionId: string
  playbackUrl: string
  user: string
  readToken: string
  durationS: number
  /** Epoch em ms em que o aparelho desliga sozinho. */
  expiresAt: number
}

/** Resposta do POST /watch/start. `watch` só vem quando o aparelho aceitou. */
export interface IWatchStartResponse extends ICommandProcedure {
  watch?: IWatchView
  error?: { field?: string; message?: string }
}

/** Coordenada normalizada (0..1) de um toque na tela espelhada. */
export interface IArgusPoint {
  x: number
  y: number
}

/** EZVault aberto por uma conversão de QR válida. */
export interface IQrConversionEzVault {
  evcode?: string
  type?: number
  box?: number
  device?: string
}

/** Conversão de um QR lido: válida/inválida, com o EZVault aberto quando válida. */
export interface IQrConversionEvent {
  at: number
  valid: boolean
  raw?: string
  ezvault?: IQrConversionEzVault
}

/** Metadados da captura de debug enviados pelo device junto com o vídeo. */
export interface IQrDebugMetadata {
  startedAt: number
  endedAt: number
  cameraRunning: boolean
  qrDetected: boolean
  qrRawResult?: string
  decodeCount?: number
  screenOpenMs?: number
  fps?: number
  appVersion?: string
  conversions?: IQrConversionEvent[]
}

/** Captura de debug da tela da câmera (GET /admin/device-debug-video). */
export interface IDebugVideo {
  id: string
  createdAt: string
  serialNumber: string
  modulockerName: string | null
  fileName: string
  fileSize: string
  mimeType: string | null
  durationMs: number
  qrDetected: boolean
  cameraRunning: boolean
  metadata: IQrDebugMetadata
  capturedAt: string | null
  expiresAt: string
}

/** Corpo do comando que liga/desliga a gravação de debug no device. */
export interface IQrcodeAnalysisPayload {
  serialNumber: string
  enabled: boolean
}

export type SeedDeliveryMode = 'unit' | 'resident'

export type SeedDeliveryFlag = 'food' | 'ifood' | 'correios'

export type SeedBoxReason =
  | 'notEnrolled'
  | 'blocked'
  | 'tampered'
  | 'dead'
  | 'doorOpen'
  | 'occupied'

export interface ISeedBoxDelivery {
  id: string
  code: string
  deliveredAt: string
}

export interface ISeedBox {
  tag: number
  slot: number
  size: string
  isThermal: boolean
  isHandi: boolean
  isExclusiveForHandi: boolean
  available: boolean
  reason: SeedBoxReason | null
  delivery?: ISeedBoxDelivery
}

export interface ISeedBoxesResponse {
  serialNumber: string
  readAt: string
  boxes: ISeedBox[]
}

export interface ISeedDeliveryOpenToken {
  token: string
  expiresInSecs: number
}

export interface ISeedDeliveryPayload {
  serialNumber: string
  mode: SeedDeliveryMode
  unitId: string
  residentId?: string
  port: number
  flag?: SeedDeliveryFlag
  obs?: string
  openToken?: string
}

export interface ISeedDeliveryResponse {
  ok: boolean
  deliveryId: string | null
  port: number
  boxIdx?: number
  mode?: string
  doorCycleStarted: boolean
  message: string
}

/** Identificadores das funcionalidades (visões) disponíveis no painel. */
/** Quantas cameras IP o aparelho suporta (espelha CameraEntity::MAX_ENABLED). */
export const VIDEO_CAMERAS_MAX = 4

/**
 * Uma camera IP no cadastro do aparelho.
 *
 * A SENHA NUNCA VEM na leitura — `hasPassword` so' diz se existe uma gravada.
 * Os campos de execucao (state, packets, ...) vem vazios quando o recurso esta
 * desligado ou a camera desabilitada.
 */
export interface IVideoCamera {
  position: number
  name?: string
  host: string
  port: number
  path: string
  username?: string
  hasPassword: boolean
  enabled: boolean
  lastStatus?: string
  lastStatusAt?: number
  state?: string
  width?: number
  height?: number
  packets?: number
  droppedUnits?: number
  msSinceLastData?: number
  recording?: boolean
  failure?: string
  failureDetail?: string
}

/** Parametros da janela de gravacao, ja' saturados pelo aparelho. */
export interface IVideoCamerasSettings {
  preRollSeconds: number
  postRollSeconds: number
  maxSeconds: number
  ringMaxMb: number
  dirMaxMb: number
  maxSessions: number
}

export interface IVideoCamerasRead extends ICommandProcedure {
  response: {
    enabled: boolean
    recording: boolean
    sessionId: string
    deliveryId: string
    boxTag: number
    settings: IVideoCamerasSettings
    cameras: IVideoCamera[]
    storage: { sessions: number; bytes: number }
  }
}

/**
 * Escrita DECLARATIVA: a lista enviada passa a ser o cadastro do aparelho, e
 * posicao ausente e' REMOVIDA. Sempre enviar a lista completa desejada.
 *
 * `password` ausente ou vazia mantem a gravada.
 */
export interface IVideoCamerasWritePayload {
  serialNumber: string
  cameras: {
    position: number
    host: string
    port?: number
    path?: string
    name?: string
    username?: string
    password?: string
    enabled?: boolean
  }[]
}

export interface IVideoCamerasWrite extends ICommandProcedure {
  response: { created: number; updated: number; removed: number }
}


export type CommandView =
  | 'settings'
  | 'connHistory'
  | 'connQuality'
  | 'pendingList'
  | 'camStatus'
  | 'messages'
  | 'powerInfo'
  | 'restoreBackup'
  | 'offlineAccess'
  | 'logTags'
  | 'qrcodeAnalysis'
  | 'videoCameras'
  | 'seedDelivery'
  | 'alarmSubsystem'
  | 'openBox'

export type PowerAlarmAction = 'disable' | 'rearm' | 'inhibit-siren'

export type PowerAlarmWindowKind = 'none' | 'alarm-disabled' | 'siren-inhibited'

export type PowerAlarmSirenMode = 'pulse' | 'cycle' | 'continuous'

export type PowerAlarmUnknown = 'UNKNOWN'

export interface IPowerAlarmInput {
  input: number
  violated: boolean | PowerAlarmUnknown
  enabled: boolean | PowerAlarmUnknown
  mode: string
  onMs: number | PowerAlarmUnknown
  offMs: number | PowerAlarmUnknown
  cycles: number | PowerAlarmUnknown
}

export interface IPowerAlarmState {
  present: boolean
  readAt?: number | PowerAlarmUnknown
  sirenConnected?: boolean | PowerAlarmUnknown
  sirenRunning?: boolean | PowerAlarmUnknown
  window?: { kind: PowerAlarmWindowKind; until: number }
  inputs?: IPowerAlarmInput[]
  stale?: boolean
  applied?: boolean
}

export interface IPowerAlarmResponse extends ICommandProcedure {
  response?: { alarm: IPowerAlarmState }
}

export interface IPowerAlarmCommandPayload {
  serialNumber: string
  action: PowerAlarmAction
  minutes?: number
}

export interface IPowerAlarmInputParams {
  enabled: boolean
  mode: PowerAlarmSirenMode
  onSeconds: number
  offSeconds: number
  cycles: number
}

export interface IPowerAlarmParams {
  inputs: IPowerAlarmInputParams[]
  scanIntervalSeconds: number
}

export type AlarmCommandAction = 'inhibit-siren' | 'disable' | 'rearm' | 'status'

export interface IAlarmCommandForm {
  action: AlarmCommandAction
  minutes: number | ''
  expiresIntervalHours: number | ''
  credits: number | ''
}

export interface IAlarmCommandPayload {
  serialNumber: string
  action: AlarmCommandAction
  minutes?: number
  expiresIntervalHours: number
  credits: number
}

export interface IAlarmCommandResponse {
  id: string
  ticket: string
  serialNumber: string
  expiresAt: string
  password: string
}

export interface IAlarmCommandRecipient {
  name: string
  phone: string
}

export interface IAlarmCommandWhatsappPayload
  extends IAlarmCommandPayload,
    IAlarmCommandRecipient {}

export interface IAlarmCommandWhatsappResponse {
  id: string
  serialNumber: string
  expiresAt: string
}

export type InspectionRecipientKind = 'user' | 'guest'

export type InspectionUserKind = 'backoffice' | 'manager'

export interface IInspectionUser {
  id: string
  name: string
  phone?: string
  kind: InspectionUserKind
}

export interface IInspectionOpenForm {
  recipientKind: InspectionRecipientKind
  userId: string
  guestName: string
  guestPhone: string
  expiresIntervalHours: number | ''
  credits: number | ''
  tags: number[]
}

export interface IInspectionGuest {
  phone: string
  name: string
}

export interface IInspectionOpenPayload {
  serialNumber: string
  expiresIntervalHours: number
  credits: number
  tags: number[]
  userId?: string
  guest?: IInspectionGuest
}

export interface IInspectionOpenResponse {
  id: string
  ticket: string
  serialNumber: string
  expiresAt: string
  password: string
}

export interface IInspectionOpenRecipient {
  name: string
  phone: string
}

export interface IInspectionOpenWhatsappPayload
  extends IInspectionOpenPayload,
    IInspectionOpenRecipient {}

export interface IInspectionOpenWhatsappResponse {
  id: string
  serialNumber: string
  expiresAt: string
}

export interface IOpenBoxManager {
  id: string
  name: string
}

export interface IOpenBoxTokenPayload {
  serialNumber: string
  tag: number
  managerId: string
}

export interface IOpenBoxTokenResponse {
  requestId: string
  expiresAt: string
  managerName: string
}

export type OpenBoxConfirmStatus =
  | 'opening'
  | 'invalid_token'
  | 'blocked'
  | 'expired'
  | 'refused'
  | 'failed'

export interface IOpenBoxConfirmPayload {
  requestId: string
  token: string
}

export interface IOpenBoxConfirmResponse {
  status: OpenBoxConfirmStatus
  attemptsLeft: number
}

export type OpenBoxStatus = 'opening' | 'opened' | 'failed' | 'refused'

export type OpenBoxOutcome = OpenBoxStatus | 'rejected' | 'timeout'

export interface IOpenBoxStatusResponse {
  status: OpenBoxStatus
  tag: number
  serialNumber: string
  operatorName: string
  managerName: string
  openedAt: string | null
  updatedAt: string
}
