export interface IGvBoxBusiness {
  bState: string
  code?: string
  expiresAt?: string
  localId?: string
  phone?: string
  id?: string
  tampered?: boolean
}

export interface IGvBox {
  business: IGvBoxBusiness
  doorIsOpen: boolean
  isAlive: boolean
  isEnrolled: boolean
  locked: boolean
  size: string
  slot: number
  tag: number
  tamperIsActive: boolean
}

export interface IGvHandledBox extends IGvBox {
  address: number
}

export interface IGvModule {
  address: number
  batteryVoltage: number
  boxes: IGvBox[]
  isAcConnected: boolean
  isAlive: boolean
  isBatteryConnected: boolean
  isEnrolled: boolean
  isMainController: boolean
}

export interface IGvPower {
  batteryCurrent: number
  batteryState: string
  batteryVoltage: number
  isActConnected: boolean
  isBatteryConnected: boolean
}

export interface IGvSystem {
  systemClock: string
  version: string
}

export interface IGvTablet {
  [key: string]: unknown
}

export interface IGvGetStatus {
  modules: IGvModule[]
  power: IGvPower
  serialNumber: string
  system: IGvSystem
  tablet: IGvTablet
}

export interface IDeviceStatus {
  action: string
  at: string
  data: IGvGetStatus
  idx: number
  result: string
  id: string
}

export interface IDeviceCachedStatus extends IDeviceStatus {
  isConnected: boolean
}

export interface IActionIntervals {
  serialNumber: string
  intervals: string[]
}

export interface IHistoryEntry {
  id: string
  idx: number
  createdAt: string
  state: number
  serialNumber: string
  status: IGvGetStatus
}

export interface IHistoryResponse {
  serialNumber: string
  from: string
  size: number
  history: IHistoryEntry[]
}

export interface ISerialNumber {
  serialNumber: string
}

export type IDeviceSettings = Record<string, unknown>

export interface IDeviceSettingsPayload {
  serialNumber: string
  settings: IDeviceSettings
}

export interface IExecSQL {
  serialNumber: string
  query: string
}

export interface IGvSqlGrid {
  result: boolean
  size: number
  rows: Array<Record<string, string | number | boolean>>
  errorMessage?: string
}

export interface ITimeoutPage {
  page: string
  timeout: number
}

export interface ITimeout {
  availablePages: string[]
  pages: ITimeoutPage[]
  result: string
}

export interface ISetTimeout {
  serialNumber: string
  pages: ITimeoutPage[]
}

export interface IUploadDb {
  serialNumber: string
  label: string
}

export interface IDownloadDbItem {
  id: string
  label: string
  createdAt: string
}

export interface IDownloadDbPayload {
  serialNumber: string
  fileId: string
}

export interface IApkResponse {
  id: string
  uploadedAt: string
  info: string
  version: string
  deviceType: string
  originalFileName: string
  file: string
}

export interface IApk {
  serialNumber: string
  payload: {
    url: string
    file: string
    scheduledDownloadDate: string
  }
}

export const BOX_BUSINESS_STATE_LABELS: Record<string, string> = {
  UNENROLLED: 'Não Inscrito',
  AVAILABLE_TO_USE: 'Disponível para Uso',
  LOCKED_FOR_USE: 'Bloqueado para Uso',
  IN_USE_NORMAL: 'Em Uso Normal',
  IN_USE_WAITING_CLOSE: 'Aguardando Fechamento',
  IN_USE_LEFT_OPENNED: 'Deixado Aberto',
  IN_USE_WAITING_TO_CONTINUE: 'Aguardando Continuação',
  IN_USE_ERROR_ON_OPEN: 'Erro ao Abrir',
  IN_USE_TAMPERED: 'Violado',
  NOT_IN_USE_TAMPERED: 'Violado',
  NOT_IN_USE_LEFT_OPENNED: 'Deixado Aberto',
  NOT_IN_USER_WAITING_TO_RESTORE: 'Aguardando Restauração',
  ANY_STATE: 'Qualquer Estado',
}

export interface IGvBoxesAction {
  serialNumber: string
  boxes: number[]
}

export interface IGvTransactionsAction {
  serialNumber: string
  transactions: string[]
}

export interface IGvBoxesActionResponse {
  idx: number
  action: string
  result: string
  at: string
  data: {
    boxes: Array<{
      box: number
      message: string
      result: string
    }>
    result: string
  }
}

export type TAtrioRequestState = 'Pending' | 'Running' | 'Done' | 'Failed'

export interface IAtrioRequest<R = unknown> {
  id: string
  serialNumber: string
  action: string
  args: Record<string, unknown>
  state: TAtrioRequestState
  result: R | null
  errorMessage?: string | null
  requestedAt: string
  finishedAt?: string | null
}

export interface IAtrioShellPayload {
  serialNumber: string
  command: string
}

export interface IAtrioShellResult {
  exitCode: number
  code: string
  stdout: string
  stderr: string
  durationMs: number
}

export interface IAtrioScheduledReset {
  enabled: boolean
  hour: number
  minute: number
  windowMinutes: number
}

export interface IAtrioScheduledResetPayload
  extends Partial<IAtrioScheduledReset> {
  serialNumber: string
}

export interface IAtrioNetworkAdapters {
  adapters: Record<string, unknown>[]
}

export type TAndroidSettingsScreen = 'network' | 'system' | 'modulocker'

export interface IAtrioAndroidSettingsPayload {
  serialNumber: string
  screen: TAndroidSettingsScreen
}

export interface IAtrioArgusFrame {
  format: string
  w: number
  h: number
  seq: number
  image: string
  receivedAt: number
}

export interface IAtrioOffsetParams {
  serialNumber: string
  offset: number
  limit: number
}

export interface IAtrioSyslogResponse {
  serialNumber: string
  data: string[]
  total: number
  offset: number
  limit: number
}

export interface IAtrioEvent {
  id: string
  event: string
  args?: Record<string, unknown> | null
  createdAt: string
}

export interface IAtrioEventsResponse {
  data: IAtrioEvent[]
  total: number
  offset: number
  limit: number
}
