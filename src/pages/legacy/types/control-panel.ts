export type StatusPower = {
  ac_online?: number
  battery_connected?: number
  current?: number
  state?: string
  voltage?: number
}

export type StatusSiren = {
  is_ringing: number
}

export type StatusTablet = {
  wifiIP: string
  wifiSSID: string
  buildDate: string
  isRoaming: boolean
  sdkVersion: number
  buildNumber: string
  carrierName: string
  deviceModel: string
  networkType: string
  serialNumber: string
  totalStorage: string
  simCardNumber: string
  androidVersion: string
  appMemoryClass: number
  isWifiConnected: boolean
  availableStorage: string
  buildFingerprint: string
  isLowMemorySystem: boolean
  totalSystemMemory: number
  deviceManufacturer: string
  lowMemoryThreshold: number
  appLargeMemoryClass: number
  availableSystemMemory: number
  isMobileDataConnected: boolean
  processorArchitecture: string
}

export type StatusTransaction = {
  iduser: string
  idtransaction: number
}

type StatusBoxes = {
  tag: number
  height: string
  opened: number
  sensor: number
  status: number
  box_uid: number
  thermal: number
  handicap: number
  reserved: number
  transaction?: StatusTransaction
}

export type StatusBridges = {
  uid: number
  boxes: StatusBoxes[]
  bus_stats: {
    errorRate: number
    errors: number
    rx: number
    tx: number
  }
  online: number
  serial: number
  address: number
  charger: number
  enroled: number
  description: string
}

export interface IAccountUI {
  currentScreen: string
  lastButtonClick: {
    buttonId: string
    callbackReceived: boolean
    callbackSuccess: boolean
    clickedAt: string
    expectedScreen: string
    navigationCompleted: boolean
    pendingCallback: string
    secondsAgo: number
  },
  lastUserInteraction: string
  navigationHistory: {
    durationSec: number
    enteredAt: string
    screen: string
  }[]
  possibleIssues: []
  screenEnteredAt: string
  secondsSinceInteraction: number
  timeOnScreenSeconds: number
}

export interface IStatusResults {
  power: StatusPower
  siren: StatusSiren
  users: {
    users_count: number
    last_user_update: string
  }
  cameraInfo: IStatusCamera
  tablet: StatusTablet
  bridges: StatusBridges[]
  version: string
  mcm_bridge: number
  network?: {
    address: string
    operator: string
    signal_dbm: number
    type: string
  }
  ui: IAccountUI
  clock: IStatusClock
}

export interface IStatusCamera {
  all_video_devices: string[]
  android_camera_count: number
  devices: {
    dev: string
    devNode: string
    exists: boolean
    name: string
    sysfs: string
  }[]
  video0_exists: boolean
  video0_isSymlink: boolean
  video4linux_count: number
}

export interface IStatusClock {
  localTime: string
  timeZoneAbbrev: string
  timeZoneDisplayName: string
  timeZoneId: string
  utcOffsetSeconds: number
  utcTime: string
}

export interface IStatusHistory {
  command: number
  error: string
  results: IStatusResults
  tid: number
  timestamp: string
  at: string
}

export interface IGetStatusCached {
  serialNumber: string
  from: string
  size?: number
}

export interface IHistoryResponse {
  serialNumber: string
  size: number
  intervals: string[]
}

export interface ILegacyControlPanelBoxes extends StatusBoxes {
  address: number
}