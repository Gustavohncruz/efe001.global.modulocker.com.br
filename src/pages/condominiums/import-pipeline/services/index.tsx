import { useMemo } from 'react'
import { useSWRConfig } from 'swr'
import {
  useGetAllLegacyCondosService,
  useGetPipelineService,
  useGetPipelinesService,
  useGetSectionService,
  usePatchImportItemService,
  usePipelineActionsService,
  usePostItemDecisionService,
  usePostLegacyPipelineService
} from '@/services/condominiums'
import { useGetPlatformMigrationsService } from '@/services/migrations/platform'
import {
  PlatformMigrationState,
  type IPlatformMigration
} from '@/pages/migrations/types'
import {
  LEGACY_IMPORT_PHASE,
  LEGACY_IMPORT_SECTION,
  type ILegacyImportPipeline
} from '../../types'
import { kindLabelsOf } from '../record-label'
import {
  IN_FLIGHT,
  REFRESH_IDLE_MS,
  REFRESH_MS,
  migrationStateOf,
  refreshIntervalOf
} from '../helpers'

/**
 * Tamanho de cada página pedida ao catálogo. Cada página é uma chamada pelo
 * barramento até o ews027, com tempo limite — página grande demais estoura o
 * tempo; o catálogo inteiro vem em quantas páginas forem precisas.
 */
export const LEGACY_CONDO_PAGE_SIZE = 200

/** Campanha que ainda anda: a lista acompanha sem clicar. */
const MIGRATION_ACTIVE: ReadonlySet<string> = new Set([
  PlatformMigrationState.notStarted,
  PlatformMigrationState.inProgress
])

export const useServicesImportCockpit = () => {
  const {
    data: condos,
    error: catalogError,
    isLoading: loadingCondos,
    isValidating: validatingCondos,
    mutate: getLegacyCondos
  } = useGetAllLegacyCondosService(LEGACY_CONDO_PAGE_SIZE)

  const {
    data: pipelines,
    isLoading: loadingPipelines,
    isValidating: validatingPipelines,
    mutate: getPipelines
  } = useGetPipelinesService(
    {},
    {
      refreshInterval: (latest?: ILegacyImportPipeline[]) =>
        (Array.isArray(latest) ? latest : []).some((pipeline) =>
          IN_FLIGHT.has(migrationStateOf(pipeline))
        )
          ? REFRESH_MS
          : 0
    }
  )

  /** Só condomínio importado tem campanha de migração a mostrar. */
  const importedCondoIds = useMemo(
    () =>
      [
        ...new Set(
          pipelines
            .filter(
              (pipeline) =>
                pipeline.phase === LEGACY_IMPORT_PHASE.Applied &&
                !!pipeline.condoId
            )
            .map((pipeline) => pipeline.condoId as string)
        )
      ].sort(),
    [pipelines]
  )

  const {
    data: migrationsPage,
    isValidating: validatingMigrations,
    mutate: getMigrations
  } = useGetPlatformMigrationsService(
    {
      offset: 0,
      limit: 500,
      'condoId[in]': importedCondoIds.join(','),
      'order[desc]': 'createdAt'
    },
    {
      enabled: importedCondoIds.length > 0,
      refreshInterval: (latest?: { data?: IPlatformMigration[] }) =>
        (latest?.data ?? []).some((migration) =>
          MIGRATION_ACTIVE.has(migration.migrationState)
        )
          ? REFRESH_IDLE_MS
          : 0
    }
  )

  const { mutate: createPipeline, isLoading: creating } =
    usePostLegacyPipelineService()

  const refresh = async () => {
    await Promise.all([
      getLegacyCondos(),
      getPipelines(),
      importedCondoIds.length ? getMigrations() : Promise.resolve()
    ])
  }

  return {
    condos: condos ?? [],
    pipelines,
    migrations: migrationsPage?.data ?? [],
    catalogFailed: !!catalogError,
    createPipeline,
    creating,
    getLegacyCondos,
    refresh,
    refreshing: validatingCondos || validatingPipelines || validatingMigrations,
    loadingCockpit: loadingCondos || loadingPipelines
  }
}

export const useServicesPipelineDetail = (pipelineId: string) => {
  const { mutate: mutateGlobal } = useSWRConfig()

  const {
    data: pipeline,
    isLoading: loadingPipeline,
    isValidating: refreshingPipeline
  } = useGetPipelineService(pipelineId, { refreshInterval: refreshIntervalOf })

  /**
   * Cada aba da etapa tem chave SWR própria: sem revalidar todas, devolver um
   * registro à importação mudaria o número do topo e deixaria a lista de baixo
   * mentindo até a troca de aba.
   */
  const refreshPipeline = async () => {
    const prefix = `/legacy-import/pipelines/${pipelineId}`

    await mutateGlobal(
      (key) => typeof key === 'string' && key.startsWith(prefix),
      undefined,
      { revalidate: true }
    )
  }

  const actions = usePipelineActionsService()
  const { mutate: decideItem } = usePostItemDecisionService()
  const { mutate: patchItem } = usePatchImportItemService()

  /**
   * Os tipos de complemento, para a tela dizer "Apto: 101" em vez do UUID. São
   * dois ou três por condomínio, então cabem numa chamada só.
   */
  const { data: kinds } = useGetSectionService(
    pipelineId,
    LEGACY_IMPORT_SECTION.UnitKind,
    { offset: 0, limit: 100 }
  )

  const kindLabels = useMemo(() => kindLabelsOf(kinds?.data ?? []), [kinds])

  return {
    pipeline,
    loadingPipeline,
    refreshingPipeline,
    refreshPipeline,
    pipelineActions: actions,
    decideItem,
    patchItem,
    kindLabels
  }
}
