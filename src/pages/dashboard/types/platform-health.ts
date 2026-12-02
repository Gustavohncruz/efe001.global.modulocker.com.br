export type IndicatorSeverity = 'critico' | 'atencao' | 'informativo'

export type IndicatorSource = 'ews006' | 'ews033' | 'ews003'

export interface IndicatorActionParam {
  key: string
  label: string
}

export interface IndicatorAction {
  key: string
  label: string
  description: string
  /** Aceita agir sobre vários itens de uma vez. */
  batch: boolean
  /** Muda estado de negócio: a tela confirma antes de executar. */
  destructive: boolean
  available: boolean
  unavailableReason?: string
  params?: IndicatorActionParam[]
}

export interface IndicatorItem {
  id: string
  label: string
  description: string | null
  since: string | null
  ageSeconds: number | null
  severity: IndicatorSeverity
  details: { label: string; value: string }[]
  /** Chaves das ações aplicáveis a este item. */
  actions: string[]
  refs?: Record<string, string>
  options?: Record<string, { value: string; label: string }[]>
}

export interface PlatformIndicator {
  key: string
  title: string
  description: string
  area: string
  severity: IndicatorSeverity
  /** `null` quando a origem não apurou. Nunca zero por falha. */
  total: number | null
  unavailable: boolean
  unavailableReason?: string
  actions: IndicatorAction[]
  items: IndicatorItem[]
  itemsLimit: number
  source: IndicatorSource
}

export interface PlatformHealthSnapshot {
  computedAt: string
  indicators: PlatformIndicator[]
  unavailableSources: { source: IndicatorSource; reason: string }[]
  /** `null` quando algum indicador não apurou. */
  totalIssues: number | null
}

export interface ActionResultItem {
  id: string
  success: boolean
  message: string | null
}

export interface PlatformActionResult {
  indicator: string
  action: string
  requested: number
  succeeded: number
  failed: number
  results: ActionResultItem[]
}
