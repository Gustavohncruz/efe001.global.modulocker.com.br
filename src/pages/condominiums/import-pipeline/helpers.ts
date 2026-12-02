import type { StatTone } from '@/components/common'
import {
  PlatformMigrationState,
  type IPlatformMigration
} from '@/pages/migrations/types'
import {
  ISSUE_PRESENTATION,
  LEGACY_IMPORT_ISSUE_KIND,
  LEGACY_IMPORT_PHASE,
  LEGACY_IMPORT_SECTION,
  LEGACY_IMPORT_SEVERITY,
  MIGRATION_STATE,
  type IIssueGroup,
  type ILegacyImportIssue,
  type ILegacyCondo,
  type ILegacyImportItem,
  type ILegacyImportPipeline,
  type IProgress,
  type IssuePresentation,
  type LegacyImportIssueKind,
  type LegacyImportPhase,
  type LegacyImportSection,
  type MigrationState
} from '../types'

export const PHASE_LABEL: Record<LegacyImportPhase, string> = {
  [LEGACY_IMPORT_PHASE.Analyzing]: 'Analisando',
  [LEGACY_IMPORT_PHASE.WaitingDevice]: 'Aguardando armário',
  [LEGACY_IMPORT_PHASE.WaitingOperator]: 'Aguardando curadoria',
  [LEGACY_IMPORT_PHASE.Applying]: 'Aplicando',
  [LEGACY_IMPORT_PHASE.Applied]: 'Aplicada',
  [LEGACY_IMPORT_PHASE.Error]: 'Erro'
}

/**
 * **Fallback** de "Blocker preenchível" — usado *só* quando o payload não traz
 * `fillable`.
 *
 * A fonte de verdade é o campo `fillable`, que o backend calcula a partir do
 * `ItemValidatorRegistry.managedKinds`. Esta lista descreve o contrato *mínimo*
 * presumido de um backend antigo demais para mandar o campo — e por isso **não**
 * é atualizada quando os `ownedKinds` mudam: mantê-la sincronizada à mão é o
 * erro que ela já cometeu no legado (ficou errada em dois dias, e num caso
 * `CondoNameConflict` fazia "Resolver" fechar a pendência sem renomear,
 * estourando o `UNIQUE(name)` no meio do apply).
 *
 * O viés é proposital: errar para "digite o valor" só atrasa; errar para "feche
 * com justificativa" fecha pendência que ninguém corrigiu.
 *
 * `SettingValueUncastable` fica de fora de propósito, embora seja `ownedKind`:
 * ele é emitido como **Warning**, e *owned* significa que o validador recalcula
 * o kind, não que ele seja Blocker — são eixos independentes.
 */
export const FILLABLE_BLOCKER_KINDS: ReadonlySet<LegacyImportIssueKind> =
  new Set([
    LEGACY_IMPORT_ISSUE_KIND.CondoCnpjMissing,
    LEGACY_IMPORT_ISSUE_KIND.CondoCnpjInvalid,
    LEGACY_IMPORT_ISSUE_KIND.CondoOwnerMissing,
    LEGACY_IMPORT_ISSUE_KIND.CondoCnpjConflict,
    LEGACY_IMPORT_ISSUE_KIND.AddressIncomplete,
    LEGACY_IMPORT_ISSUE_KIND.ResidentPhoneMissing,
    LEGACY_IMPORT_ISSUE_KIND.ResidentNameMissing,
    LEGACY_IMPORT_ISSUE_KIND.UnitValueEmpty,
    LEGACY_IMPORT_ISSUE_KIND.UnitKindCountMismatch
  ])

/**
 * **Blockers de colisão com um `UNIQUE` do destino.**
 *
 * Eixo diferente do `fillable`, e por isso não é segunda fonte de verdade: só é
 * consultado **quando o backend já disse `fillable: false`**, para responder
 * outra pergunta — *fechar esta pendência encerra mesmo o assunto?*
 *
 * Para estes, não. O backend aceita o `resolve`, mas "registrei uma
 * justificativa" não muda o dado: o serial continua ocupado, o nome continua
 * duplicado. A pendência some da tela, o `confirm` passa, e a violação reaparece
 * no meio do apply — depois que a curadoria já não existe.
 *
 * `CondoNameConflict` está aqui como rede para a janela em que o front deploya
 * antes do backend; com o ews034 em produção o payload já responde
 * `fillable: true` e esta entrada fica inerte.
 */
export const CONFLICT_BLOCKER_KINDS: ReadonlySet<LegacyImportIssueKind> =
  new Set([
    LEGACY_IMPORT_ISSUE_KIND.CondoNameConflict,
    LEGACY_IMPORT_ISSUE_KIND.ModulockerSerialConflict
  ])

/**
 * Decide como a pendência é apresentada.
 *
 * **O `fillable` do payload é a autoridade.** A lista local é fallback e só
 * entra quando o campo não vem. Quando os dois discordam, o payload ganha —
 * sempre, e nos dois sentidos.
 */
export const classifyIssue = (issue: ILegacyImportIssue): IssuePresentation => {
  if (issue.severity === LEGACY_IMPORT_SEVERITY.Warning) {
    return ISSUE_PRESENTATION.Warning
  }

  const fillable =
    typeof issue.fillable === 'boolean'
      ? issue.fillable
      : FILLABLE_BLOCKER_KINDS.has(issue.kind)

  if (fillable) return ISSUE_PRESENTATION.FillableBlocker

  // Não é preenchível: o backend aceita resolver. Mas resolver só é desfecho
  // honesto quando fechar a pendência de fato encerra o assunto.
  return CONFLICT_BLOCKER_KINDS.has(issue.kind)
    ? ISSUE_PRESENTATION.ConflictBlocker
    : ISSUE_PRESENTATION.DecisionBlocker
}

/**
 * Chave de agrupamento: `kind` + `field` + **mensagem**.
 *
 * A mensagem entra porque sem ela causas distintas colapsavam num grupo só —
 * dois `ModulockerSerialConflict` de armários diferentes viravam um badge com a
 * mensagem do primeiro, e o "Resolver" fechava os dois com a mesma
 * justificativa, sem o operador ver o segundo.
 *
 * É agrupamento por texto, e isso é frágil por natureza: a projeção do backend
 * não expõe discriminador estruturado. Fica registrado como portão — o ideal é
 * o backend publicar esse discriminador como campo.
 */
const groupKeyOf = (issue: ILegacyImportIssue): string =>
  `${issue.kind}:${issue.field ?? ''}:${issue.message}`

/**
 * Agrupa as pendências **abertas de todos os itens da seção** por causa raiz.
 *
 * Issue já resolvida sai: não é acionável, e mantê-la visível faz o operador
 * procurar botão onde não há o que fazer.
 */
export const groupIssues = (items: ILegacyImportItem[]): IIssueGroup[] => {
  const buckets = new Map<string, IIssueGroup>()

  ;(items ?? []).forEach((item) => {
    ;(item.issues ?? [])
      .filter((issue) => !issue.resolvedAt)
      .forEach((issue) => {
        const key = groupKeyOf(issue)
        const existing = buckets.get(key)

        if (existing) {
          existing.issues.push(issue)

          if (!existing.itemIds.includes(item.id)) {
            existing.itemIds.push(item.id)
          }

          return
        }

        buckets.set(key, {
          key,
          kind: issue.kind,
          severity: issue.severity,
          presentation: classifyIssue(issue),
          message: issue.message,
          issues: [issue],
          itemIds: [item.id]
        })
      })
  })

  return Array.from(buckets.values())
}

/** Pendências abertas de um item, sem agrupar — para o detalhe do próprio item. */
export const openIssuesOf = (item: ILegacyImportItem): ILegacyImportIssue[] =>
  (item.issues ?? []).filter((issue) => !issue.resolvedAt)

export const migrationStateOf = (
  pipeline?: ILegacyImportPipeline | null
): MigrationState => {
  if (!pipeline) return MIGRATION_STATE.NotStarted

  const counters = pipeline.counters
  const pending = (counters?.failures ?? 0) + (counters?.notAttempted ?? 0)

  switch (pipeline.phase) {
    case LEGACY_IMPORT_PHASE.Analyzing:
      return MIGRATION_STATE.Analyzing

    case LEGACY_IMPORT_PHASE.WaitingDevice:
      return MIGRATION_STATE.WaitingDevice

    case LEGACY_IMPORT_PHASE.WaitingOperator:
      return (counters?.openBlockers ?? 0) > 0
        ? MIGRATION_STATE.Blocked
        : MIGRATION_STATE.ReadyToConfirm

    case LEGACY_IMPORT_PHASE.Applying:
      return MIGRATION_STATE.Applying

    case LEGACY_IMPORT_PHASE.Applied:
      return pending ? MIGRATION_STATE.AppliedPartial : MIGRATION_STATE.Applied

    default:
      return pipeline.confirmedAt
        ? MIGRATION_STATE.ApplyStopped
        : MIGRATION_STATE.AnalysisFailed
  }
}

export const STATE_LABEL: Record<MigrationState, string> = {
  [MIGRATION_STATE.NotStarted]: 'Não iniciada',
  [MIGRATION_STATE.Analyzing]: 'Analisando',
  [MIGRATION_STATE.WaitingDevice]: 'Aguardando armário',
  [MIGRATION_STATE.ReadyToConfirm]: 'Pronta para confirmar',
  [MIGRATION_STATE.Blocked]: 'Curadoria travada',
  [MIGRATION_STATE.Applying]: 'Aplicando',
  [MIGRATION_STATE.Applied]: 'Concluída',
  [MIGRATION_STATE.AppliedPartial]: 'Concluída com pendências',
  [MIGRATION_STATE.AnalysisFailed]: 'Análise falhou',
  [MIGRATION_STATE.ApplyStopped]: 'Parada para você resolver'
}

export const STATE_TONE: Record<MigrationState, StatTone> = {
  [MIGRATION_STATE.NotStarted]: 'default',
  [MIGRATION_STATE.Analyzing]: 'primary',
  [MIGRATION_STATE.WaitingDevice]: 'warning',
  [MIGRATION_STATE.ReadyToConfirm]: 'success',
  [MIGRATION_STATE.Blocked]: 'error',
  [MIGRATION_STATE.Applying]: 'primary',
  [MIGRATION_STATE.Applied]: 'success',
  [MIGRATION_STATE.AppliedPartial]: 'warning',
  [MIGRATION_STATE.AnalysisFailed]: 'error',
  [MIGRATION_STATE.ApplyStopped]: 'error'
}

/** As fases em que a execução anda sozinha — e a tela se atualiza. */
export const IN_FLIGHT: ReadonlySet<MigrationState> = new Set([
  MIGRATION_STATE.Analyzing,
  MIGRATION_STATE.Applying
])

export const REFRESH_MS = 15_000

/**
 * @param pipeline a importação, com os `counters` da API
 * @returns o andamento e o rótulo que diz **qual** dos dois números está na
 * tela: antes do `confirm` mede-se a curadoria, porque nada foi gravado;
 * depois, o que entrou no destino sobre o que foi confirmado. `null` quando o
 * backend não mandou contadores
 */
export const progressOf = (
  pipeline: ILegacyImportPipeline
): IProgress | null => {
  const counters = pipeline.counters
  if (!counters) return null

  if (pipeline.confirmedAt) {
    const applied = counters.applied ?? 0
    const failures = counters.failures ?? 0
    const total = Math.max(0, (counters.items || 0) - (counters.dismissed ?? 0))

    return {
      percent: total ? (applied / total) * 100 : 0,
      failedPercent: total ? (failures / total) * 100 : 0,
      label: `${applied} de ${total} gravados`
    }
  }

  const open = (counters.openBlockers ?? 0) + (counters.openWarnings ?? 0)
  const issues = counters.issues ?? 0

  return {
    percent: issues ? ((issues - open) / issues) * 100 : 100,
    failedPercent: 0,
    label: issues
      ? `${issues - open} de ${issues} pendências resolvidas`
      : 'Nenhuma pendência levantada'
  }
}

/**
 * @returns o próximo passo do operador em três palavras, ou `null` quando não
 * há o que fazer — a execução anda sozinha, ou acabou
 */
export const nextStepOf = (
  state: MigrationState,
  pipeline?: ILegacyImportPipeline
): string | null => {
  switch (state) {
    case MIGRATION_STATE.NotStarted:
      return 'Iniciar importação'

    case MIGRATION_STATE.WaitingDevice:
      return 'Retomar análise'

    case MIGRATION_STATE.ReadyToConfirm:
      return 'Confirmar importação'

    case MIGRATION_STATE.Blocked:
      return `Resolver ${pipeline?.counters?.openBlockers ?? 0}`

    case MIGRATION_STATE.AnalysisFailed:
      return 'Analisar de novo'

    case MIGRATION_STATE.ApplyStopped:
    case MIGRATION_STATE.AppliedPartial:
      return 'Corrigir e reaplicar'

    default:
      return null
  }
}

export const IMPORT_FILTER = {
  All: 'all',
  NeedsYou: 'needs-you',
  Running: 'running',
  Imported: 'imported',
  MigrationPending: 'migration-pending',
  NotStarted: 'not-started'
} as const

export type ImportFilter = (typeof IMPORT_FILTER)[keyof typeof IMPORT_FILTER]

export const IMPORT_FILTER_LABEL: Record<ImportFilter, string> = {
  [IMPORT_FILTER.All]: 'Todos',
  [IMPORT_FILTER.NeedsYou]: 'Precisam de você',
  [IMPORT_FILTER.Running]: 'Em execução',
  [IMPORT_FILTER.Imported]: 'Importados',
  [IMPORT_FILTER.MigrationPending]: 'Migração pendente',
  [IMPORT_FILTER.NotStarted]: 'Não iniciados'
}

/**
 * Os estados em que a importação espera alguém: armário que não respondeu,
 * curadoria, erro e gravação que terminou com sobra.
 */
export const NEEDS_YOU: ReadonlySet<MigrationState> = new Set([
  MIGRATION_STATE.WaitingDevice,
  MIGRATION_STATE.ReadyToConfirm,
  MIGRATION_STATE.Blocked,
  MIGRATION_STATE.AnalysisFailed,
  MIGRATION_STATE.ApplyStopped,
  MIGRATION_STATE.AppliedPartial
])

/**
 * @param value valor do `legacyCondoId` ou do `id` do catálogo
 * @returns a chave de cruzamento condomínio ↔ importação, imune às chaves e à
 * caixa com que o Delphi grava o `UUIDINSTALL`
 */
export const canonicalCondoId = (value?: string | null): string =>
  (value ?? '').toString().trim().replace(/[{}]/g, '').toLowerCase()

/**
 * @param pipelines todas as importações conhecidas
 * @returns a importação de cada condomínio; havendo mais de uma na história do
 * condomínio — uma cancelada e outra nova —, a aberta ganha da encerrada,
 * porque é a que tem o que fazer
 */
export const pipelinesByCondo = (
  pipelines: ILegacyImportPipeline[]
): Map<string, ILegacyImportPipeline> => {
  const map = new Map<string, ILegacyImportPipeline>()

  for (const pipeline of pipelines) {
    const key = canonicalCondoId(pipeline.legacyCondoId)
    const current = map.get(key)
    const open = migrationStateOf(pipeline) !== MIGRATION_STATE.Applied

    if (
      !current ||
      (open && migrationStateOf(current) === MIGRATION_STATE.Applied)
    ) {
      map.set(key, pipeline)
    }
  }

  return map
}

export interface ICondoEntry {
  condo: ILegacyCondo
  pipeline?: ILegacyImportPipeline
  state: MigrationState
  /** A campanha de migração para o EVO mais recente do condomínio */
  migration?: IPlatformMigration
}

/**
 * @param condos o catálogo do legado
 * @param pipelines todas as importações
 * @returns uma linha por condomínio do catálogo, mais uma por importação cujo
 * condomínio o catálogo não trouxe — sem ela, a importação existia e não
 * aparecia em lugar nenhum
 */
export const condoEntriesOf = (
  condos: ILegacyCondo[],
  pipelines: ILegacyImportPipeline[]
): ICondoEntry[] => {
  const byCondo = pipelinesByCondo(pipelines)
  const known = new Set(condos.map((condo) => canonicalCondoId(condo.id)))

  const orphans: ILegacyCondo[] = [...byCondo.entries()]
    .filter(([key]) => !known.has(key))
    .map(([, pipeline]) => ({
      id: pipeline.legacyCondoId,
      site: pipeline.legacySite,
      description: pipeline.legacyDescription,
      cnpj: pipeline.legacyCnpj ?? '',
      razaoSocial: '',
      mcmCount: 0,
      userCount: 0,
      activeMcmCount: 0,
      businessModel: 0,
      lastTransactionAt: '',
      imported: pipeline.phase === LEGACY_IMPORT_PHASE.Applied
    }))

  return [...condos, ...orphans].map((condo) => {
    const pipeline = byCondo.get(canonicalCondoId(condo.id))

    return { condo, pipeline, state: migrationStateOf(pipeline) }
  })
}

/**
 * Importado é ter uma importação `Applied` na história — o `imported` do
 * catálogo —, mesmo que uma nova esteja aberta por cima.
 */
export const isImported = (entry: ICondoEntry): boolean =>
  entry.condo.imported ||
  entry.state === MIGRATION_STATE.Applied ||
  entry.state === MIGRATION_STATE.AppliedPartial

/**
 * A migração para o EVO ainda tem o que fazer: nunca foi disparada, ou algum
 * armário dela falhou.
 */
export const isMigrationPending = (entry: ICondoEntry): boolean =>
  isImported(entry) &&
  (!entry.migration ||
    entry.migration.migrationState === PlatformMigrationState.errorOnAtLeastOne)

export const matchesImportFilter = (
  filter: ImportFilter,
  entry: ICondoEntry
): boolean => {
  switch (filter) {
    case IMPORT_FILTER.NeedsYou:
      return NEEDS_YOU.has(entry.state)
    case IMPORT_FILTER.Running:
      return IN_FLIGHT.has(entry.state)
    case IMPORT_FILTER.Imported:
      return isImported(entry)
    case IMPORT_FILTER.MigrationPending:
      return isMigrationPending(entry)
    case IMPORT_FILTER.NotStarted:
      return entry.state === MIGRATION_STATE.NotStarted && !isImported(entry)
    default:
      return true
  }
}

/** Minúsculas e sem acento: "sao" acha "São". */
export const foldText = (value?: string | null): string =>
  (value ?? '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export const searchCondoEntries = (
  entries: ICondoEntry[],
  query: string
): ICondoEntry[] => {
  const text = foldText(query.trim())
  if (!text) return entries

  const digits = text.replace(/\D/g, '')

  return entries.filter(
    (entry) =>
      foldText(entry.condo.description).includes(text) ||
      foldText(entry.condo.site).includes(text) ||
      foldText(entry.condo.razaoSocial).includes(text) ||
      (digits.length >= 3 &&
        (entry.condo.cnpj ?? '').replace(/\D/g, '').includes(digits))
  )
}

const SECTION_ORDER: LegacyImportSection[] = Object.values(
  LEGACY_IMPORT_SECTION
)

/**
 * @param pipeline a importação, com o resumo por seção
 * @returns a seção que está sendo gravada agora e o quanto dela já entrou, ou
 * `null` quando nada está em gravação — a aplicação segue a ordem fixa das
 * seções, então a primeira incompleta é onde a execução está
 */
export const currentSectionOf = (
  pipeline: ILegacyImportPipeline
): { section: LegacyImportSection; applied: number; total: number } | null => {
  const sections = pipeline.sections ?? []
  if (!sections.length) return null

  const bySection = new Map(sections.map((entry) => [entry.section, entry]))

  for (const section of SECTION_ORDER) {
    const summary = bySection.get(section)
    if (!summary) continue

    const total = summary.items - (summary.dismissed ?? 0)
    if (total <= 0) continue

    if ((summary.applied ?? 0) < total) {
      return { section, applied: summary.applied ?? 0, total }
    }
  }

  return null
}

export const REFRESH_APPLYING_MS = 5_000

/** Fases paradas à espera de alguém: o que mudar por fora aparece sem clicar. */
export const REFRESH_IDLE_MS = 30_000

/**
 * @param pipeline a importação corrente
 * @returns o intervalo de revalidação em ms: curto durante a gravação, em que
 * as encomendas entram às milhares; médio na análise; longo enquanto espera
 * alguém; `0` só quando acabou sem sobra — aí não há mais o que mudar
 */
export const refreshIntervalOf = (
  pipeline?: ILegacyImportPipeline | null
): number => {
  const state = migrationStateOf(pipeline)

  if (!pipeline || state === MIGRATION_STATE.Applied) return 0
  if (state === MIGRATION_STATE.Applying) return REFRESH_APPLYING_MS
  if (state === MIGRATION_STATE.Analyzing) return REFRESH_MS

  return REFRESH_IDLE_MS
}

/**
 * `UnitKindValue` é o nome da tabela; "Complementos" é o que o operador
 * reconhece na tela do condomínio. Traduzir aqui, e uma vez só, é o que impede
 * a tela de falar o dicionário do banco.
 */
export const SECTION_LABEL: Record<LegacyImportSection, string> = {
  [LEGACY_IMPORT_SECTION.Condo]: 'Condomínio',
  [LEGACY_IMPORT_SECTION.BusinessModel]: 'Modelo de negócio',
  [LEGACY_IMPORT_SECTION.CondoSetting]: 'Configurações do condomínio',
  [LEGACY_IMPORT_SECTION.ComplementKind]: 'Categorias de complemento',
  [LEGACY_IMPORT_SECTION.UnitKind]: 'Tipos de complemento',
  [LEGACY_IMPORT_SECTION.UnitKindValue]: 'Complementos',
  [LEGACY_IMPORT_SECTION.Unit]: 'Unidades',
  [LEGACY_IMPORT_SECTION.Modulocker]: 'Armários',
  [LEGACY_IMPORT_SECTION.LocalSetting]: 'Configurações do local',
  [LEGACY_IMPORT_SECTION.ModulockerSetting]: 'Configurações do armário',
  [LEGACY_IMPORT_SECTION.Resident]: 'Moradores',
  [LEGACY_IMPORT_SECTION.Delivery]: 'Encomendas'
}

/**
 * @param pipeline a importação, com os `counters` da API
 * @returns os números de encomenda, ou `null` quando nenhum chegou — as
 * encomendas são **um** item na contagem de seção, então sem estas chaves a
 * barra diria "0 de 1" durante a meia hora que a gravação leva
 */
export const deliveryProgressOf = (
  pipeline?: ILegacyImportPipeline | null
): {
  processed: number
  total: number
  rejected: number
  failed: number
  known: boolean
} | null => {
  const counters = pipeline?.counters
  if (!counters) return null

  const imported = counters.deliveryImported ?? 0
  const already = counters.deliveryAlreadyImported ?? 0
  const rejected = counters.deliveryRejected ?? 0
  const failed = counters.deliveryFailed ?? 0
  const skipped = counters.deliverySkipped ?? 0
  const total = counters.deliveryTotal ?? 0

  const processed = imported + already + rejected + failed + skipped

  if (!processed && !total) return null

  return { processed, total, rejected, failed, known: total > 0 }
}

/**
 * O nome de cada causa como o operador a reconhece. A mensagem do backend
 * carrega o registro ("Serial ML-0042 já cadastrado…"), então serve de exemplo,
 * não de título.
 */
export const ISSUE_KIND_LABEL: Record<LegacyImportIssueKind, string> = {
  [LEGACY_IMPORT_ISSUE_KIND.CondoCnpjMissing]: 'Condomínio sem CNPJ',
  [LEGACY_IMPORT_ISSUE_KIND.CondoCnpjInvalid]: 'CNPJ do condomínio inválido',
  [LEGACY_IMPORT_ISSUE_KIND.CondoOwnerMissing]:
    'Condomínio sem proprietário no legado',
  [LEGACY_IMPORT_ISSUE_KIND.CondoCnpjConflict]:
    'CNPJ já usado por outro condomínio',
  [LEGACY_IMPORT_ISSUE_KIND.CondoNameConflict]:
    'Nome já usado por outro condomínio',
  [LEGACY_IMPORT_ISSUE_KIND.CondoAlreadyImported]:
    'Condomínio já existe na plataforma',
  [LEGACY_IMPORT_ISSUE_KIND.AddressIncomplete]: 'Endereço incompleto',
  [LEGACY_IMPORT_ISSUE_KIND.BusinessModelCoercedToCondo]:
    'Modelo de negócio tratado como condomínio',
  [LEGACY_IMPORT_ISSUE_KIND.BusinessModelDivergentAcrossModules]:
    'Modelo de negócio diferente entre armários',
  [LEGACY_IMPORT_ISSUE_KIND.BusinessModelInactive]: 'Modelo de negócio inativo',
  [LEGACY_IMPORT_ISSUE_KIND.LogicalUnitWithoutModule]:
    'Unidade lógica sem módulo',
  [LEGACY_IMPORT_ISSUE_KIND.SettingKeyUnmapped]:
    'Configuração sem correspondência',
  [LEGACY_IMPORT_ISSUE_KIND.SettingDraftDivergence]:
    'Configuração diferente da gravada no armário',
  [LEGACY_IMPORT_ISSUE_KIND.SettingDraftMissing]:
    'Configuração ausente no armário',
  [LEGACY_IMPORT_ISSUE_KIND.SettingConflictAcrossModulockers]:
    'Configuração diferente entre armários',
  [LEGACY_IMPORT_ISSUE_KIND.SettingValueUncastable]:
    'Valor de configuração inválido',
  [LEGACY_IMPORT_ISSUE_KIND.UnitKindOrderGap]:
    'Ordem dos níveis de complemento com falha',
  [LEGACY_IMPORT_ISSUE_KIND.UnitKindNoComplementKind]:
    'Nível de complemento sem categoria',
  [LEGACY_IMPORT_ISSUE_KIND.UnitValueEmpty]: 'Unidade com complemento vazio',
  [LEGACY_IMPORT_ISSUE_KIND.UnitKindCountMismatch]:
    'Unidade com níveis faltando',
  [LEGACY_IMPORT_ISSUE_KIND.ResidentPhoneMissing]: 'Morador sem telefone',
  [LEGACY_IMPORT_ISSUE_KIND.ResidentNameMissing]: 'Morador sem nome',
  [LEGACY_IMPORT_ISSUE_KIND.ResidentPhoneShared]:
    'Mesmo telefone em mais de um morador',
  [LEGACY_IMPORT_ISSUE_KIND.ResidentLegacyUuidDuplicated]:
    'Morador com identificador repetido no legado',
  [LEGACY_IMPORT_ISSUE_KIND.ResidentMultipleUnits]:
    'Morador em mais de uma unidade',
  [LEGACY_IMPORT_ISSUE_KIND.ResidentDuplicateName]:
    'Moradores com o mesmo nome',
  [LEGACY_IMPORT_ISSUE_KIND.ModulockerSerialConflict]:
    'Armário já cadastrado em outro condomínio',
  [LEGACY_IMPORT_ISSUE_KIND.ModulockerLayoutUnderivable]:
    'Layout do armário não reconhecido',
  [LEGACY_IMPORT_ISSUE_KIND.UnitValueNormalization]:
    'Complemento ajustado na importação',
  [LEGACY_IMPORT_ISSUE_KIND.BoxParametroUnknown]:
    'Porta com parâmetro desconhecido',
  [LEGACY_IMPORT_ISSUE_KIND.BoxTamperUnknown]:
    'Porta com sensor de violação desconhecido',
  [LEGACY_IMPORT_ISSUE_KIND.DeliveryUserUnresolved]:
    'Encomenda sem morador encontrado',
  [LEGACY_IMPORT_ISSUE_KIND.DeliveryBoxUnresolved]:
    'Encomenda sem porta encontrada',
  [LEGACY_IMPORT_ISSUE_KIND.DeliveryStatusUnmapped]:
    'Encomenda com situação desconhecida',
  [LEGACY_IMPORT_ISSUE_KIND.DeliveryWithoutLocacao]: 'Encomenda sem locação',
  [LEGACY_IMPORT_ISSUE_KIND.DeliveryTrailNonMonotonic]:
    'Encomenda com histórico fora de ordem'
}

/** O nome do campo do de-para, para o formulário não mostrar a chave crua. */
export const FIELD_LABEL: Record<string, string> = {
  cnpj: 'CNPJ',
  razaoSocial: 'Razão social',
  name: 'Nome',
  phone: 'Telefone',
  value: 'Valor',
  key: 'Chave',
  address: 'Endereço',
  serialNumber: 'Serial'
}
