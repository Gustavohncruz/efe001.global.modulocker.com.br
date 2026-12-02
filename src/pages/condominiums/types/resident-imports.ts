export const RESIDENT_IMPORT_STATUS = {
  Pending: 'Pending',
  Queued: 'Queued',
  Running: 'Running',
  Done: 'Done',
  Error: 'Error'
} as const

export type ResidentImportStatus =
  (typeof RESIDENT_IMPORT_STATUS)[keyof typeof RESIDENT_IMPORT_STATUS]

export const RESIDENT_IMPORT_ITEM_STATUS = {
  Pending: 'Pending',
  Running: 'Running',
  Created: 'Created',
  Updated: 'Updated',
  Failed: 'Failed',
  Invited: 'Invited'
} as const

export type ResidentImportItemStatus =
  (typeof RESIDENT_IMPORT_ITEM_STATUS)[keyof typeof RESIDENT_IMPORT_ITEM_STATUS]

export interface IResidentImportUnit {
  kindId: string
  value: string
}

export interface IResidentImportRow {
  phone: string
  name: string
  units: IResidentImportUnit[]
}

export interface IExternalCallTrace {
  state: string
  done: boolean
  attempts: number
  errorMessage?: string
  lastAttemptAt?: string
}

export interface IModulockerDeviceTrace {
  serial: string
  success: boolean
  errorMessage?: string
  at: string
}

export interface IModulockerTrace extends IExternalCallTrace {
  expected: number
  accepted: number
  devices?: IModulockerDeviceTrace[]
}

export interface IResidentImportItemSync {
  legacy: IExternalCallTrace
  modulockers: IModulockerTrace
}

export interface IResidentImportBatch {
  id: string
  condoId?: string
  status: ResidentImportStatus
  total: number
  queuePosition?: number
  pendingExternalCalls?: number
  processed?: number
  created?: number
  updated?: number
  failed?: number
  invited: number
  startedAt?: string
  finishedAt?: string
  errorMessage?: string
  createdAt: string
}

export interface IResidentImportItem {
  id: string
  rowIndex: number
  phone: string
  name: string
  units: IResidentImportUnit[]
  status: ResidentImportItemStatus
  errorCode?: string
  errorMessage?: string
  residentId?: string
  identifierId?: string
  sync?: IResidentImportItemSync
}

export interface IResidentImportPage<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}
