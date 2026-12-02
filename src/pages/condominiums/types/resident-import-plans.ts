export const RESIDENT_IMPORT_PLAN_STATUS = {
  Pending: 'Pending',
  Parsing: 'Parsing',
  SheetSelection: 'SheetSelection',
  Review: 'Review',
  Approved: 'Approved',
  Discarded: 'Discarded',
  Canceled: 'Canceled',
  Error: 'Error'
} as const

export type ResidentImportPlanStatus =
  (typeof RESIDENT_IMPORT_PLAN_STATUS)[keyof typeof RESIDENT_IMPORT_PLAN_STATUS]

export const PLAN_ROW_DECISION = {
  Keep: 'Keep',
  Drop: 'Drop'
} as const

export type PlanRowDecision =
  (typeof PLAN_ROW_DECISION)[keyof typeof PLAN_ROW_DECISION]

/** O veredito do engine sobre a linha. `Duplicate` é a cópia que ele descartou. */
export const PLAN_ROW_VERDICT = {
  Approved: 'Approved',
  ApprovedWithSignals: 'ApprovedWithSignals',
  Rejected: 'Rejected',
  Duplicate: 'Duplicate'
} as const

export type PlanRowVerdict =
  (typeof PLAN_ROW_VERDICT)[keyof typeof PLAN_ROW_VERDICT]

export const PLAN_ROW_PRESENCE = {
  New: 'New',
  Existing: 'Existing',
  Invited: 'Invited'
} as const

export type PlanRowPresence =
  (typeof PLAN_ROW_PRESENCE)[keyof typeof PLAN_ROW_PRESENCE]

export interface IPlanRow {
  /** a identidade da linha no plano — o `rowIndex` recomeça a cada aba */
  id: number
  rowIndex: number
  sheet: string
  name: string
  phone: string
  /** nome do nível de unidade → valor lido da planilha */
  location: Record<string, string>
  verdict: PlanRowVerdict
  errors: string[]
  signals: string[]
  decision?: PlanRowDecision
  edited?: boolean
  presence?: PlanRowPresence
  invite?: { id: string; link: string }
  whatsappConfirmedBy?: string
  whatsappConfirmedAt?: string
}

export interface IPlanRowPatch {
  name?: string
  phone?: string
  location?: Record<string, string>
  decision?: PlanRowDecision
  phoneWhatsappConfirmed?: boolean
}

/** Um grupo de valores de um nível: o que vai para o cadastro e o que ele absorve. */
export interface IPlanBucket {
  value: string
  members: string[]
}

export interface IPlanKindConformance {
  kindId: string
  kindName: string
  buckets: IPlanBucket[]
  /** as grafias que a assimilação automática não teve como decidir */
  loose: string[]
}

export interface IPlanReport {
  total: number
  approved: number
  approvedWithSignals: number
  rejected: number
  /** as cópias que o engine descartou — sem elas os números não fecham */
  duplicates: number
  sheets: string[]
  globalSignals: string[]
  codeDistribution: Record<string, number>
  fatalError?: string
}

export interface IPlanPresenceCounts {
  new: number
  existing: number
  invited: number
}

export const IMPORT_INVITE_STATE = {
  Waiting: 'Waiting',
  Acked: 'Acked',
  NotAcked: 'NotAcked',
  Expired: 'Expired'
} as const

export type ImportInviteState =
  (typeof IMPORT_INVITE_STATE)[keyof typeof IMPORT_INVITE_STATE]

export interface IImportInvite {
  id: string
  phone: string
  link: string
  residents: { name: string; kindValues: string[] }[]
  state: ImportInviteState
  notifiedAt?: string
  ackedAt?: string
  expiresAt: string
  errorMessage?: string
}

export interface IImportInviteCounts {
  total: number
  notified: number
  waiting: number
  acked: number
  notAcked: number
  expired: number
}

export interface IPlanFile {
  available: boolean
  expiresAt?: string
}

export interface IPlanCancelResult {
  id: string
  status: typeof RESIDENT_IMPORT_PLAN_STATUS.Canceled
  expired: number
}

export interface IPlanApproveResult {
  invites: number
  persons: number
  existing: number
  invited: number
  importId?: string
}

export interface IResidentImportPlan {
  id: string
  code: string
  condo?: { id: string; name?: string; directResidentEnroll?: boolean }
  filename: string
  fileSize: number
  status: ResidentImportPlanStatus
  sheetOptions?: string[]
  selectedSheets?: string[]
  report?: IPlanReport
  rows?: IPlanRow[]
  conformance?: IPlanKindConformance[]
  errorMessage?: string
  residentImportId?: string
  structure?: IPlanStructure
  approvedAt?: string
  file?: IPlanFile
  presence?: IPlanPresenceCounts
  invites?: IImportInvite[]
  createdAt: string
}

/**
 * O confronto entre a estrutura do condomínio e a da planilha.
 *
 * O engine devolve `CAMPO_LOCALIZACAO_OBRIGATORIO_AUSENTE` para três causas com
 * conserto diferente. É este bloco que separa as três: `seeded` falso é
 * condomínio sem estrutura, `missing` é coluna que a planilha não trouxe, e
 * `unknown` é nível que o condomínio não conhece.
 */
export interface IPlanStructure {
  seeded: boolean
  required: { kindId: string; name: string }[]
  provided: string[]
  missing: string[]
  unknown: string[]
  incompleteRows: number
}

export const RESIDENT_IMPORT_STAGE = {
  Queued: 'Queued',
  Reading: 'Reading',
  SheetChoice: 'SheetChoice',
  Review: 'Review',
  Importing: 'Importing',
  Done: 'Done',
  Failed: 'Failed',
  Discarded: 'Discarded',
  Canceled: 'Canceled'
} as const

export type ResidentImportStage =
  (typeof RESIDENT_IMPORT_STAGE)[keyof typeof RESIDENT_IMPORT_STAGE]

export interface IImportFeedReason {
  code: string
  rows: number
}

/** Um card da lista: plano e lote fundidos numa importação só. */
export interface IImportFeedItem {
  planId?: string
  code?: string
  importId?: string
  condo: { id: string; name: string }
  filename?: string
  stage: ResidentImportStage
  needsAction: boolean
  counts?: {
    total: number
    approved: number
    rejected: number
    duplicates: number
  }
  progress?: {
    total: number
    processed: number
    created: number
    updated: number
    failed: number
    invited: number
  }
  invites?: IImportInviteCounts
  file?: IPlanFile
  topReasons: IImportFeedReason[]
  structure?: IPlanStructure
  errorMessage?: string
  requestedBy?: string
  createdAt: string
  updatedAt: string
}


export interface IImportSearchResponse {
  info: {
    total: number
    size: number
    offset: number
    limit: number
    query?: string
  }
  data: IImportFeedItem[]
}
