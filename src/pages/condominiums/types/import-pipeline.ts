/**
 * Tela "Pipeline de Importação" — curadoria do que será gravado no ews034.
 *
 * Contrato do backend: `ews034` → `LegacyImportController`.
 */

export const LEGACY_IMPORT_PHASE = {
  Analyzing: 'Analyzing',
  WaitingDevice: 'WaitingDevice',
  WaitingOperator: 'WaitingOperator',
  Applying: 'Applying',
  Applied: 'Applied',
  Error: 'Error'
} as const

export type LegacyImportPhase =
  (typeof LEGACY_IMPORT_PHASE)[keyof typeof LEGACY_IMPORT_PHASE]

export const LEGACY_IMPORT_SECTION = {
  Condo: 'Condo',
  BusinessModel: 'BusinessModel',
  CondoSetting: 'CondoSetting',
  ComplementKind: 'ComplementKind',
  UnitKind: 'UnitKind',
  UnitKindValue: 'UnitKindValue',
  Unit: 'Unit',
  Modulocker: 'Modulocker',
  LocalSetting: 'LocalSetting',
  ModulockerSetting: 'ModulockerSetting',
  Resident: 'Resident',
  Delivery: 'Delivery'
} as const

export type LegacyImportSection =
  (typeof LEGACY_IMPORT_SECTION)[keyof typeof LEGACY_IMPORT_SECTION]

export const LEGACY_IMPORT_DECISION = {
  Pending: 'Pending',
  Approved: 'Approved',
  Skipped: 'Skipped'
} as const

export type LegacyImportDecision =
  (typeof LEGACY_IMPORT_DECISION)[keyof typeof LEGACY_IMPORT_DECISION]

export const LEGACY_IMPORT_SEVERITY = {
  Blocker: 'Blocker',
  Warning: 'Warning'
} as const

export type LegacyImportSeverity =
  (typeof LEGACY_IMPORT_SEVERITY)[keyof typeof LEGACY_IMPORT_SEVERITY]

/**
 * Catálogo de pendências — cópia à mão do `LegacyImportIssueKind` do `ec010`
 * (`ews034/legacy-import/legacy-import-issue.interface.ts`). O front não
 * consome o `ec010` (não há submódulo nem dependência), então a cópia é o único
 * vínculo — e cópia à mão erra.
 *
 * `DeliveryWithoutLocacao` e `DeliveryTrailNonMonotonic` estão aqui de
 * propósito: ainda não estão no `ec010` mergeado, mas entram pela PR
 * `feat/import-legado-catalogo-encomenda`. São declarações adiantadas, não
 * invenções — a regra desta lista é **não faltar** kind emitido, não "ter
 * exatamente os do `ec010` de hoje".
 */
export const LEGACY_IMPORT_ISSUE_KIND = {
  CondoCnpjMissing: 'CondoCnpjMissing',
  CondoCnpjInvalid: 'CondoCnpjInvalid',
  CondoOwnerMissing: 'CondoOwnerMissing',
  CondoCnpjConflict: 'CondoCnpjConflict',
  CondoNameConflict: 'CondoNameConflict',
  CondoAlreadyImported: 'CondoAlreadyImported',
  AddressIncomplete: 'AddressIncomplete',
  BusinessModelCoercedToCondo: 'BusinessModelCoercedToCondo',
  BusinessModelDivergentAcrossModules: 'BusinessModelDivergentAcrossModules',
  BusinessModelInactive: 'BusinessModelInactive',
  LogicalUnitWithoutModule: 'LogicalUnitWithoutModule',
  SettingKeyUnmapped: 'SettingKeyUnmapped',
  SettingDraftDivergence: 'SettingDraftDivergence',
  SettingDraftMissing: 'SettingDraftMissing',
  SettingConflictAcrossModulockers: 'SettingConflictAcrossModulockers',
  SettingValueUncastable: 'SettingValueUncastable',
  UnitKindOrderGap: 'UnitKindOrderGap',
  UnitKindNoComplementKind: 'UnitKindNoComplementKind',
  UnitValueEmpty: 'UnitValueEmpty',
  UnitKindCountMismatch: 'UnitKindCountMismatch',
  ResidentPhoneMissing: 'ResidentPhoneMissing',
  ResidentNameMissing: 'ResidentNameMissing',
  ResidentPhoneShared: 'ResidentPhoneShared',
  ResidentLegacyUuidDuplicated: 'ResidentLegacyUuidDuplicated',
  ResidentMultipleUnits: 'ResidentMultipleUnits',
  ResidentDuplicateName: 'ResidentDuplicateName',
  ModulockerSerialConflict: 'ModulockerSerialConflict',
  ModulockerLayoutUnderivable: 'ModulockerLayoutUnderivable',
  UnitValueNormalization: 'UnitValueNormalization',
  BoxParametroUnknown: 'BoxParametroUnknown',
  BoxTamperUnknown: 'BoxTamperUnknown',
  DeliveryUserUnresolved: 'DeliveryUserUnresolved',
  DeliveryBoxUnresolved: 'DeliveryBoxUnresolved',
  DeliveryStatusUnmapped: 'DeliveryStatusUnmapped',
  DeliveryWithoutLocacao: 'DeliveryWithoutLocacao',
  DeliveryTrailNonMonotonic: 'DeliveryTrailNonMonotonic'
} as const

export type LegacyImportIssueKind =
  (typeof LEGACY_IMPORT_ISSUE_KIND)[keyof typeof LEGACY_IMPORT_ISSUE_KIND]

/** Os estados que o badge de pendência precisa distinguir. */
export const ISSUE_PRESENTATION = {
  /** Blocker que o operador resolve **digitando** — sem botão de resolver */
  FillableBlocker: 'FillableBlocker',
  /** Blocker que o operador resolve **decidindo**, com justificativa */
  DecisionBlocker: 'DecisionBlocker',
  /** Blocker cuja resolução **não** desfaz a colisão */
  ConflictBlocker: 'ConflictBlocker',
  /** Informativo — não trava o `confirm` */
  Warning: 'Warning'
} as const

export type IssuePresentation =
  (typeof ISSUE_PRESENTATION)[keyof typeof ISSUE_PRESENTATION]

export interface ILegacyImportIssue {
  id: string
  kind: LegacyImportIssueKind
  severity: LegacyImportSeverity
  /** Campo do `targetData` a que a pendência se refere, quando houver */
  field?: string | null
  message: string
  resolution?: Record<string, unknown> | null
  resolvedAt?: string | null
  /**
   * **Calculado pelo backend** a partir do `managedKinds` real dos validadores.
   * É a fonte de verdade sobre "fecha por preenchimento" —
   * `FILLABLE_BLOCKER_KINDS` é só o espelho local, usado como fallback.
   */
  fillable?: boolean
}

export interface ILegacyImportItem {
  id: string
  section: LegacyImportSection
  legacyRef: string
  order: number
  sourceData: Record<string, unknown>
  targetData: Record<string, unknown>
  decision: LegacyImportDecision
  status: string
  errorMessage?: string | null
  issues: ILegacyImportIssue[]
}

/** Uma linha do `sections` das rotas de pipeline. */
export interface ISectionSummary {
  section: LegacyImportSection
  items: number
  openBlockers: number
  openWarnings: number
  /** Itens que o destino recusou no apply */
  failures?: number
  /** Itens que entraram no destino */
  applied?: number
  /** A execução não chegou neles — **não** inclui os dispensados */
  notAttempted?: number
  /** O operador mandou não importar */
  dismissed?: number
}

/** `counters` que só o `GET /pipelines/:id` devolve. */
export interface IPipelineCounters {
  items: number
  openBlockers: number
  openWarnings: number
  issues: number
  /** Itens recusados no apply — backend anterior à rota `failures` não manda */
  failures?: number
  applied?: number
  /** A execução não chegou neles — **não** inclui os dispensados */
  notAttempted?: number
  /** O operador mandou não importar */
  dismissed?: number
  /**
   * As encomendas de um condomínio são **um** item em `tbl_018`, então os
   * contadores acima diriam "0 de 1" durante a meia hora que a gravação leva.
   * Estas chaves vêm do jsonb de `tbl_017.counters`, gravado página a página.
   */
  deliveryTotal?: number
  deliveryImported?: number
  deliveryAlreadyImported?: number
  deliveryRejected?: number
  deliveryFailed?: number
  deliverySkipped?: number
}

export interface ILegacyImportPipeline {
  id: string
  legacyCondoId: string
  legacySite: string
  legacyDescription: string
  phase: LegacyImportPhase
  analyzedAt?: string | null
  confirmedAt?: string | null
  appliedAt?: string | null
  errorMessage?: string | null
  createdAt?: string
  /** Condomínio no destino, gravado quando a aplicação chega ao fim */
  condoId?: string | null
  /** Seriais dos armários que seguravam a análise, quando em `WaitingDevice` */
  pendingSerials?: string[]
  /**
   * Identificação do condomínio no legado, do snapshot congelado. Vem `null`
   * enquanto a análise não gravou o snapshot — nome e site são o que sempre
   * existe.
   */
  legacyCnpj?: string | null
  legacyCity?: string | null
  counters?: IPipelineCounters
  /** Resumo por seção — o mosaico da fila e o badge de cada aba */
  sections?: ISectionSummary[]
}

/**
 * Uma pendência do `GET /pipelines/:id/issues`, já com a origem.
 *
 * `section` e `itemId` são o caminho de volta: a aba de pendências mostra a
 * mensagem, e é por eles que o botão leva o operador ao registro onde se
 * corrige.
 */
export interface IPipelineIssue extends ILegacyImportIssue {
  section: LegacyImportSection | null
  itemId: string | null
  legacyRef: string | null
  /** `Skipped` significa aberta, mas já não travando a confirmação */
  decision?: LegacyImportDecision | null
  /** O backend só manda o de-para na pendência preenchível */
  sourceData?: Record<string, unknown> | null
  targetData?: Record<string, unknown> | null
}

/**
 * Uma causa do `GET /pipelines/:id/issues/summary`: as pendências abertas
 * agrupadas por `(kind, severity, field)`, sem paginação.
 */
export interface IIssueSummaryGroup {
  kind: LegacyImportIssueKind
  severity: LegacyImportSeverity
  field: string | null
  /** Fecha só preenchendo o registro — `resolve` é recusado */
  fillable: boolean
  count: number
  /** Quantas das `count` estão em registro descartado, e já não travam */
  dismissed: number
  sections: LegacyImportSection[]
  sampleMessage: string
  /** O que ajustar, para os bloqueios que o backend sabe orientar */
  guidance: string | null
}

export interface IPipelineIssuesResponse {
  data: IPipelineIssue[]
  count: number
  offset: number
  limit: number
}

/**
 * Uma linha do resultado da aplicação. `GET /pipelines/:id/failures` (o que o
 * destino recusou) e `GET /pipelines/:id/applied` (o que entrou) devolvem o
 * mesmo formato.
 */
export interface IResultRow {
  id: string
  section: LegacyImportSection
  legacyRef: string
  status: string
  errorMessage?: string | null
  decision: LegacyImportDecision
  /** Identificação do registro criado no destino, nas linhas de `/applied` */
  appliedRef?: string | null
  sourceData?: Record<string, unknown> | null
  targetData?: Record<string, unknown> | null
}

export interface IResultResponse {
  data: IResultRow[]
  count: number
  offset: number
  limit: number
}

/** O estrago de dispensar um registro, do `GET /items/:id/impact`. */
export interface IItemImpact {
  itemId: string
  section: LegacyImportSection
  legacyRef: string
  decision: LegacyImportDecision
  dependents: { section: LegacyImportSection; count: number }[]
  total: number
}

export interface ISectionResponse {
  data: ILegacyImportItem[]
  count: number
  offset: number
  limit: number
}

/**
 * Agrupamento de pendências por causa raiz.
 *
 * O grupo é **da seção inteira**, não de um item. `ResidentPhoneShared` dispara
 * em massa — 618 moradores para 122 telefones —, e cada morador é um item
 * próprio; agrupar por item renderizaria os mesmos 618 badges que o
 * agrupamento existe para evitar.
 */
export interface IIssueGroup {
  key: string
  kind: LegacyImportIssueKind
  severity: LegacyImportSeverity
  presentation: IssuePresentation
  message: string
  issues: ILegacyImportIssue[]
  /** Itens alcançados por esta causa — o caminho de volta para editar */
  itemIds: string[]
}

/**
 * O estado da migração **como o operador o lê**.
 *
 * As seis fases do backend não bastam: `Error` antes do `confirm` é análise
 * falhada e depois dele é gravação parada; `Applied` com sobras não é o mesmo
 * desfecho que `Applied` limpa.
 */
export const MIGRATION_STATE = {
  NotStarted: 'NotStarted',
  Analyzing: 'Analyzing',
  WaitingDevice: 'WaitingDevice',
  ReadyToConfirm: 'ReadyToConfirm',
  Blocked: 'Blocked',
  Applying: 'Applying',
  Applied: 'Applied',
  AppliedPartial: 'AppliedPartial',
  AnalysisFailed: 'AnalysisFailed',
  ApplyStopped: 'ApplyStopped'
} as const

export type MigrationState =
  (typeof MIGRATION_STATE)[keyof typeof MIGRATION_STATE]

/** O andamento do cartão — ver `progressOf`. */
export interface IProgress {
  /** 0–100 */
  percent: number
  label: string
  /** Fatia de erro da barra, quando há registros que o destino recusou */
  failedPercent: number
}

/**
 * A recusa do `confirm`, detalhada: o backend responde a confirmação barrada
 * com a lista dos bloqueantes em aberto e, em cada um, o que ajustar e por onde
 * a pendência fecha.
 */
export interface IBlockerReport {
  message: string
  openBlockers: number
  /** `true` quando há mais bloqueantes do que os detalhados aqui */
  truncated: boolean
  blockers: {
    id: string
    kind: string
    message: string
    section?: LegacyImportSection | null
    itemId?: string | null
    legacyRef?: string | null
    field?: string | null
    fillable?: boolean
    /** O que precisa ser ajustado neste caso */
    guidance?: string | null
    /** Por onde a pendência se fecha */
    howToClose?: string
  }[]
}

/**
 * O `status` de um item que o destino recusou. O `/failures` sem ele devolve
 * junto os que a execução nem tentou — e a lista diria "301 recusados" onde
 * houve **uma** recusa e 300 registros nunca tentados.
 */
export const ITEM_STATUS_FAILED = 'Failed'
