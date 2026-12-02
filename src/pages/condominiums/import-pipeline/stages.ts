import {
  IconAdjustments,
  IconBuildingCommunity,
  IconLock,
  IconPackage,
  IconSettings,
  IconSitemap,
  IconUsers,
  type TablerIcon
} from '@tabler/icons-react'
import {
  LEGACY_IMPORT_SECTION,
  type ISectionSummary,
  type LegacyImportSection
} from '../types'

export interface IStageDef {
  key: string
  label: string
  Icon: TablerIcon
  sections: LegacyImportSection[]
}

export const STAGES: IStageDef[] = [
  {
    key: 'condo',
    label: 'Dados do condomínio',
    Icon: IconBuildingCommunity,
    sections: [LEGACY_IMPORT_SECTION.Condo]
  },
  {
    key: 'condo-settings',
    label: 'Parâmetros do condomínio',
    Icon: IconSettings,
    sections: [
      LEGACY_IMPORT_SECTION.CondoSetting,
      LEGACY_IMPORT_SECTION.BusinessModel
    ]
  },
  {
    key: 'structure',
    label: 'Estrutura da edificação',
    Icon: IconSitemap,
    sections: [
      LEGACY_IMPORT_SECTION.ComplementKind,
      LEGACY_IMPORT_SECTION.UnitKind,
      LEGACY_IMPORT_SECTION.UnitKindValue,
      LEGACY_IMPORT_SECTION.Unit
    ]
  },
  {
    key: 'modulockers',
    label: 'Dados dos Modulockers',
    Icon: IconLock,
    sections: [LEGACY_IMPORT_SECTION.Modulocker]
  },
  {
    key: 'modulocker-settings',
    label: 'Parâmetros dos Modulockers',
    Icon: IconAdjustments,
    sections: [
      LEGACY_IMPORT_SECTION.ModulockerSetting,
      LEGACY_IMPORT_SECTION.LocalSetting
    ]
  },
  {
    key: 'residents',
    label: 'Moradores',
    Icon: IconUsers,
    sections: [LEGACY_IMPORT_SECTION.Resident]
  },
  {
    key: 'deliveries',
    label: 'Histórico de encomendas',
    Icon: IconPackage,
    sections: [LEGACY_IMPORT_SECTION.Delivery]
  }
]

export interface IStageSummary {
  def: IStageDef
  items: number
  applied: number
  failures: number
  notAttempted: number
  dismissed: number
  openBlockers: number
  openWarnings: number
}

/**
 * @param sections o `sections[]` do `GET /pipelines/:id`
 * @returns uma linha por etapa, na ordem do layout; etapa sem nenhuma seção
 * produzida sai da lista, e contador ausente conta como zero
 */
export const stageSummariesOf = (
  sections: ISectionSummary[] = []
): IStageSummary[] => {
  const bySection = new Map(sections.map((entry) => [entry.section, entry]))

  return STAGES.map((def) => {
    const parts = def.sections
      .map((section) => bySection.get(section))
      .filter((entry): entry is ISectionSummary => !!entry)

    if (!parts.length) return null

    return parts.reduce<IStageSummary>(
      (total, part) => ({
        def: total.def,
        items: total.items + part.items,
        applied: total.applied + (part.applied ?? 0),
        failures: total.failures + (part.failures ?? 0),
        notAttempted: total.notAttempted + (part.notAttempted ?? 0),
        dismissed: total.dismissed + (part.dismissed ?? 0),
        openBlockers: total.openBlockers + part.openBlockers,
        openWarnings: total.openWarnings + part.openWarnings
      }),
      {
        def,
        items: 0,
        applied: 0,
        failures: 0,
        notAttempted: 0,
        dismissed: 0,
        openBlockers: 0,
        openWarnings: 0
      }
    )
  }).filter((entry): entry is IStageSummary => !!entry)
}

export const STAGE_STATE = {
  Done: 'done',
  Paused: 'paused',
  Running: 'running',
  Queued: 'queued',
  Dismissed: 'dismissed'
} as const

export type StageState = (typeof STAGE_STATE)[keyof typeof STAGE_STATE]

/**
 * @param stages as etapas somadas, na ordem do layout
 * @param problemsOf quantos registros esperam o operador em cada etapa
 * @param current a seção que está sendo gravada agora, quando há alguma
 * @returns o estado de cada etapa, na mesma ordem; `paused` sai em **uma só** —
 * a primeira com trabalho, porque a aplicação anda de cima para baixo e para
 * nela; as de baixo com pendência ficam em `queued`
 */
export const stageStatesOf = (
  stages: IStageSummary[],
  problemsOf: (stage: IStageSummary) => number,
  current?: LegacyImportSection | null
): StageState[] => {
  const firstWithProblem = stages.findIndex((stage) => problemsOf(stage) > 0)

  return stages.map((stage, index) => {
    const total = stage.items - stage.dismissed

    if (stage.items > 0 && stage.dismissed === stage.items)
      return STAGE_STATE.Dismissed
    if (index === firstWithProblem) return STAGE_STATE.Paused
    if (total > 0 && stage.applied === total) return STAGE_STATE.Done
    if (current && stage.def.sections.includes(current))
      return STAGE_STATE.Running

    return STAGE_STATE.Queued
  })
}
