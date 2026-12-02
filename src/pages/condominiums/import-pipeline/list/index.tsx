import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { DataTable, InfoBanner } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import {
  IMPORT_FILTER,
  IN_FLIGHT,
  REFRESH_MS,
  canonicalCondoId,
  condoEntriesOf,
  matchesImportFilter,
  searchCondoEntries,
  type ICondoEntry,
  type ImportFilter
} from '../helpers'
import { useServicesImportCockpit } from '../services'
import { ImportToolbar, condoColumns } from '../components'
import { pipelinePath } from '../paths'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const importHeader: ContentHeader = commonHeaders.condominiums.importPipeline

const ROWS_PER_PAGE = 20

const ImportPipelineList = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()

  const origin = useCurrentPathWithFilters()
  const { activeFilters } = useListingFilters()

  const {
    condos,
    pipelines,
    migrations,
    catalogFailed,
    createPipeline,
    creating,
    getLegacyCondos,
    refresh,
    refreshing,
    loadingCockpit
  } = useServicesImportCockpit()

  const filter =
    (activeFilters['importState[eq]'] as ImportFilter) ?? IMPORT_FILTER.All
  const query = (activeFilters['description[like]'] as string) ?? ''

  /**
   * A campanha mais recente de cada condomínio. A lista vem em `createdAt`
   * decrescente, então a primeira de cada um é a que vale.
   */
  const migrationByCondo = useMemo(() => {
    const map = new Map<string, (typeof migrations)[number]>()

    for (const migration of migrations) {
      const key = canonicalCondoId(migration.condoId)
      if (key && !map.has(key)) map.set(key, migration)
    }

    return map
  }, [migrations])

  const entries: ICondoEntry[] = useMemo(
    () =>
      condoEntriesOf(condos, pipelines).map((entry) => ({
        ...entry,
        migration: migrationByCondo.get(
          canonicalCondoId(entry.pipeline?.condoId ?? entry.condo.id)
        )
      })),
    [condos, pipelines, migrationByCondo]
  )

  const counts = useMemo(
    () =>
      Object.fromEntries(
        Object.values(IMPORT_FILTER).map((value) => [
          value,
          entries.filter((entry) => matchesImportFilter(value, entry)).length
        ])
      ) as Record<ImportFilter, number>,
    [entries]
  )

  const visible = useMemo(
    () =>
      searchCondoEntries(entries, query).filter((entry) =>
        matchesImportFilter(filter, entry)
      ),
    [entries, query, filter]
  )

  const offset = Number(activeFilters.offset ?? 0)
  const limit = Number(activeFilters.limit ?? ROWS_PER_PAGE)

  /**
   * A paginação é do conjunto **já filtrado**: as pílulas e a busca recortam o
   * catálogo que veio inteiro, então fatiar aqui é o mesmo que a tabela faria —
   * e mantém o rodapé padrão dentro da lista.
   */
  const paged = useMemo(
    () => visible.slice(offset, offset + limit),
    [visible, offset, limit]
  )

  const inFlight = entries.some((entry) => IN_FLIGHT.has(entry.state))

  /**
   * A flag `imported` do catálogo não acompanha a importação sozinha: quem se
   * revalida é o `GET /pipelines`, e `imported` sai do `GET /condos`, que o
   * backend calcula como "tem pipeline `Applied`". Rebuscar na transição — a
   * última execução parou — fecha essa distância sem pôr um segundo poll de pé.
   */
  const wasInFlight = useRef(false)

  useEffect(() => {
    if (wasInFlight.current && !inFlight) getLegacyCondos()
    wasInFlight.current = inFlight
  }, [inFlight, getLegacyCondos])

  const open = (entry: ICondoEntry) =>
    navigate(pipelinePath(entry.pipeline?.id ?? ''), {
      state: { from: origin }
    })

  const start = async (entry: ICondoEntry) => {
    try {
      const result = await createPipeline(entry.condo.id)
      const pipelineId = result?.data?.id ?? result?.id

      await refresh()
      if (pipelineId)
        navigate(pipelinePath(pipelineId), { state: { from: origin } })
    } catch {
      await refresh()
    }
  }

  const columns = useMemo(
    () =>
      condoColumns({ theme, starting: creating, onOpen: open, onStart: start }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, creating]
  )

  return (
    <ContentWrapper contentHeader={importHeader}>
      <PageContent>
        <InfoBanner>
          Nada é gravado no destino antes da confirmação. Até lá, tudo é
          análise.
        </InfoBanner>
        {catalogFailed && (
          <InfoBanner variant="error">
            O catálogo do legado não respondeu. A lista mostra só os condomínios
            que já têm importação; use Atualizar para tentar de novo.
          </InfoBanner>
        )}
        <InfoBanner variant="warning">
          Não execute a sincronização antiga de condomínios enquanto houver
          importação em aberto: ela sobrescreve nome e descrição do condomínio e
          desfaz a curadoria.
        </InfoBanner>

        <ImportToolbar
          counts={counts}
          count={visible.length}
          onRefresh={refresh}
          refreshing={refreshing}
          liveSeconds={inFlight ? REFRESH_MS / 1000 : 0}
        />

        <DataTable<ICondoEntry>
          columns={columns}
          data={paged}
          loading={loadingCockpit}
          skeletonCount={limit}
          getRowKey={(entry) => canonicalCondoId(entry.condo.id)}
          minWidth={1040}
          paginationInfo={{
            total: visible.length,
            offset,
            limit,
            size: paged.length
          }}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ImportPipelineList }
