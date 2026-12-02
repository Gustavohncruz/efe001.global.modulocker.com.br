import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IIssueSummaryGroup,
  IItemImpact,
  ILegacyImportPipeline,
  IPipelineCounters,
  IPipelineIssuesResponse,
  IResultResponse,
  ISectionResponse,
  LegacyImportDecision,
  LegacyImportIssueKind,
  LegacyImportPhase,
  LegacyImportSection,
  LegacyImportSeverity
} from '@/pages/condominiums/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/legacy-import'

/**
 * `GET /legacy-import/pipelines` — **devolve array puro, sem envelope**.
 *
 * O `listPipelines` do backend retorna a lista e o guard repassa como está.
 * Tratar como `{ data: [...] }` faria a listagem exibir "nenhuma pipeline" para
 * sempre. O `Array.isArray` cobre os dois formatos, para não quebrar se o
 * envelope aparecer depois.
 */
export const useGetPipelinesService = (
  params: { phase?: LegacyImportPhase },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/pipelines`, params: params.phase ? params : {} },
    undefined,
    options
  )

  const pipelines: ILegacyImportPipeline[] = Array.isArray(data)
    ? data
    : ((data as { data?: ILegacyImportPipeline[] })?.data ?? [])

  return { data: pipelines, ...rest }
}

export const useGetPipelineService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/pipelines/${id}` },
    undefined,
    { enabled: !!id, ...options }
  )

  return {
    data: data as ILegacyImportPipeline & { counters?: IPipelineCounters },
    ...rest
  }
}

export const useGetSectionService = (
  pipelineId: string | undefined,
  section: LegacyImportSection,
  params: { offset?: number; limit?: number } = {},
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/pipelines/${pipelineId}/sections/${section}`, params },
    undefined,
    { enabled: !!pipelineId, ...options }
  )

  return { data: data as ISectionResponse, ...rest }
}

/**
 * Pendências da pipeline **inteira**, e não as dos itens de uma seção.
 *
 * É a fonte da aba "Pendências e Erros". O filtro por severidade vai para o
 * backend, e não para a tela: filtrar aqui esconderia parte da página trazida e
 * a contagem passaria a mentir.
 */
export const useGetPipelineIssuesService = (
  pipelineId: string | undefined,
  params: {
    offset?: number
    limit?: number
    severity?: LegacyImportSeverity
    /** A causa, do resumo — é o que liga o resumo à lista de ocorrências */
    kind?: LegacyImportIssueKind
    /**
     * A seção do registro de origem — é o que a tela de etapa recorta. Aceita
     * várias separadas por vírgula: uma etapa pode ter quatro seções.
     */
    section?: string
  } = {},
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/pipelines/${pipelineId}/issues`, params },
    undefined,
    { enabled: !!pipelineId, ...options }
  )

  return { data: data as IPipelineIssuesResponse, ...rest }
}

/**
 * As pendências abertas agrupadas por causa, sem paginação: é o que diz ao
 * operador o que falta, uma linha por causa, e não por registro.
 */
export const useGetPipelineIssuesSummaryService = (
  pipelineId: string | undefined,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/pipelines/${pipelineId}/issues/summary` },
    undefined,
    { enabled: !!pipelineId, ...options }
  )

  return {
    data: (data as { data?: IIssueSummaryGroup[] })?.data ?? [],
    ...rest
  }
}

export const useGetPipelineFailuresService = (
  pipelineId: string | undefined,
  params: {
    offset?: number
    limit?: number
    status?: string
    /** A `key` da causa, do resumo — sem ela vêm todas as causas juntas */
    cause?: string
    /** Uma ou várias separadas por vírgula */
    section?: string
    search?: string
  } = {},
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/pipelines/${pipelineId}/failures`, params },
    undefined,
    { enabled: !!pipelineId, ...options }
  )

  return { data: data as IResultResponse, ...rest }
}

export const useGetPipelineAppliedService = (
  pipelineId: string | undefined,
  params: {
    offset?: number
    limit?: number
    /** Uma ou várias separadas por vírgula */
    section?: string
    search?: string
  } = {},
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/pipelines/${pipelineId}/applied`, params },
    undefined,
    { enabled: !!pipelineId, ...options }
  )

  return { data: data as IResultResponse, ...rest }
}

/**
 * @param itemId item cujo impacto se quer medir; `null` enquanto o diálogo de
 * dispensa está fechado, para o número ser buscado só quando ele abre
 */
export const useGetItemImpactService = (
  itemId: string | null,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/items/${itemId}/impact` },
    undefined,
    { enabled: !!itemId, ...options }
  )

  return { data: data as IItemImpact, ...rest }
}

/**
 * O operador preenche o que falta.
 *
 * **Só o que ele digita vai em `targetData`.** Insumo de comparação é fato da
 * análise e mora em `sourceData`, que nenhuma rota do backend escreve — mandar
 * `sourceData` daqui não teria efeito e mascararia a intenção. O backend
 * revalida e fecha sozinho os Blockers preenchíveis que passaram a estar
 * válidos; a tela não fecha issue por conta própria.
 */
export const usePatchImportItemService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/items`, 'PATCH')

  const patchItem = async (
    itemId: string,
    targetData: Record<string, unknown>
  ) => await mutate({ url: `${BASE}/items/${itemId}`, data: { targetData } })

  return { mutate: patchItem, ...rest }
}

export const usePostItemDecisionService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/items`, 'POST')

  const decideItem = async (itemId: string, decision: LegacyImportDecision) =>
    await mutate({
      url: `${BASE}/items/${itemId}/decision`,
      data: { decision }
    })

  return { mutate: decideItem, ...rest }
}

/**
 * Fecha pendência **de decisão**.
 *
 * O backend **recusa** para Blocker preenchível. A tela nem oferece o botão
 * nesse caso (ver `classifyIssue`), então esta chamada só é alcançável para
 * pendência de decisão.
 */
export const usePostResolveIssueService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/issues`, 'POST')

  const resolveIssue = async (
    issueId: string,
    resolution: Record<string, unknown>
  ) =>
    await mutate({
      url: `${BASE}/issues/${issueId}/resolve`,
      data: { resolution }
    })

  return { mutate: resolveIssue, ...rest }
}

/**
 * Fecha de uma vez todas as pendências abertas de uma causa. O backend recusa o
 * lote inteiro se uma delas fechar só preenchendo.
 */
export const usePostResolveIssuesByKindService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/pipelines`, 'POST')

  const resolveByKind = async (
    pipelineId: string,
    kind: LegacyImportIssueKind,
    resolution: Record<string, unknown>
  ) =>
    (await mutate({
      url: `${BASE}/pipelines/${pipelineId}/issues/resolve-by-kind`,
      data: { kind, resolution }
    })) as { resolved: number }

  return { mutate: resolveByKind, ...rest }
}

export const usePipelineActionsService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/pipelines`, 'POST')

  const confirm = async (id: string) =>
    await mutate({ url: `${BASE}/pipelines/${id}/confirm` })

  /** Reaplica só o que ainda não entrou — não regrava o que já está no destino. */
  const applyPending = async (id: string) =>
    await mutate({ url: `${BASE}/pipelines/${id}/apply-pending` })

  const retry = async (id: string) =>
    await mutate({ url: `${BASE}/pipelines/${id}/retry` })

  const resume = async (id: string) =>
    await mutate({ url: `${BASE}/pipelines/${id}/resume` })

  /**
   * Relê o legado e reanalisa — **descarta** itens, pendências e o snapshot.
   * O backend recusa em `Applying` e `Applied`; a tela só oferece o botão nas
   * demais fases, então a recusa é rede, não caminho.
   */
  const reanalyze = async (id: string) =>
    await mutate({ url: `${BASE}/pipelines/${id}/reanalyze` })

  /**
   * Declara encerrada uma aplicação que parou de andar. Não desfaz o que
   * entrou; devolve as ações que só existem em `Error`.
   */
  const halt = async (id: string) =>
    await mutate({ url: `${BASE}/pipelines/${id}/halt` })

  /**
   * Apaga a pipeline e libera o condomínio.
   *
   * @param id vai **no fim** do caminho porque o middleware de autenticação do
   * gateway não aceita parâmetro no meio da rota — `pipelines/:id/cancel` é 404
   */
  const cancel = async (id: string) =>
    await mutate({ url: `${BASE}/pipeline-cancel/${id}` })

  return {
    confirm,
    applyPending,
    retry,
    resume,
    reanalyze,
    halt,
    cancel,
    ...rest
  }
}
