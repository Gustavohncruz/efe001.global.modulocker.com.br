import { useMemo, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  IconAlertTriangle,
  IconArchive,
  IconChartLine,
  IconInbox,
  IconSend,
  IconUserOff
} from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  EmptyState,
  RefreshButton,
  Segmented,
  SkeletonCard
} from '@/components/common'
import { commonHeaders } from '@/helpers/headers'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import { useTheme, withAlpha } from '@/theme'
import {
  ActionModal,
  CellSheet,
  MatrixPanel,
  ParkingSheet,
  ProblemsBanner,
  StationSheet,
  SyncablesPanel,
  UhuraRowActions,
  legacyColumns,
  stationColumns,
  stuckColumns
} from './components'
import {
  kpiTone,
  kpis,
  legacyViews,
  matrixView,
  parseActionRequest,
  problemChips,
  problemsTitle,
  stationActions,
  stationHref,
  stationView,
  stuckRows,
  syncablesView,
  unavailableSections,
  viewHref,
  viewOf,
  type UhuraView
} from './helpers'
import { useServicesGetUhura, useServicesGetUhuraSyncables } from './services'

const VIEWS: { value: UhuraView; label: string }[] = [
  { value: 'barramento', label: 'Barramento' },
  { value: 'syncables', label: 'Syncables' }
]

const kpiIcon: Record<string, ReactNode> = {
  'Parado no outbox': <IconSend size={21} />,
  'Em parking': <IconInbox size={21} />,
  'Filas sem consumidor': <IconUserOff size={21} />,
  'Filas legadas': <IconArchive size={21} />
}

/** Ambiente › Uhura: o que está parado no barramento e como a malha está escoando. */
const UhuraPage = () => {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const { uhura, getUhura, loadingUhura, refreshingUhura } =
    useServicesGetUhura()
  const visao = viewOf(params)
  const {
    syncables,
    syncablesAt,
    getSyncables,
    loadingSyncables,
    refreshingSyncables
  } = useServicesGetUhuraSyncables(visao === 'syncables')
  const syncView = useMemo(
    () => (syncables ? syncablesView(syncables, syncablesAt) : null),
    [syncables, syncablesAt]
  )

  // As idades são medidas contra a leitura, não contra o relógio da tela: o
  // retrato inteiro é de um instante só.
  const now = uhura ? new Date(uhura.collectedAt).getTime() : 0

  const view = useMemo(
    () =>
      uhura
        ? {
            title: problemsTitle(uhura),
            chips: problemChips(uhura),
            kpis: kpis(uhura, now).filter((kpi) => !kpi.missing),
            unavailable: unavailableSections(uhura),
            stuck: stuckRows(uhura, now),
            stations: uhura.stations.map((station) =>
              stationView(station, now)
            ),
            matrix: matrixView(uhura),
            metricsOff: uhura.sources.metrics === 'indisponivel',
            legacy: legacyViews(uhura)
          }
        : null,
    [uhura, now]
  )

  const sheet = params.get('ver')
  const action = useMemo(
    () => (params.has('tipo') ? parseActionRequest(params) : null),
    [params]
  )

  const columns = useMemo(
    () => ({
      stuck: stuckColumns(theme),
      stations: stationColumns(theme),
      legacy: legacyColumns(theme)
    }),
    [theme]
  )

  const sections = () => {
    if (loadingUhura && !view) return <SkeletonCard mode="section" />
    if (!view)
      return (
        <EmptyState
          message="Não foi possível ler o barramento."
          icon={<IconAlertTriangle size={32} />}
        />
      )

    return (
      <>
        {!!view.unavailable.length && (
          <div
            className="flex items-center gap-2 rounded-[10px] border px-3 py-2 text-[13px]"
            style={{
              borderColor: withAlpha(theme.text.warning, 0.5),
              color: theme.text.warning
            }}
          >
            <IconAlertTriangle size={18} />
            Sem métricas nem logs do barramento nesta leitura:{' '}
            {view.unavailable.join(', ')} ficam de fora.
          </div>
        )}

        <ProblemsBanner title={view.title} chips={view.chips} />

        <SectionCard
          title="Indicadores"
          colunas={view.kpis.length === 3 ? 3 : 4}
        >
          {view.kpis.map((kpi) => (
            <KpiItem
              key={kpi.name}
              label={kpi.name}
              value={kpi.value}
              note={kpi.note}
              tone={kpiTone[kpi.tone]}
              icon={kpiIcon[kpi.name] ?? <IconChartLine size={21} />}
            />
          ))}
        </SectionCard>

        <SectionCard
          title="Coisas paradas"
          badge={`${view.stuck.length} ${view.stuck.length === 1 ? 'item' : 'itens'}`}
          badgeAlerta={view.stuck.length > 0}
        >
          <div className="col-span-full">
            {view.stuck.length ? (
              <DataTable
                data={view.stuck}
                paginated={false}
                minWidth={0}
                getRowKey={(row) => row.key}
                columns={columns.stuck}
                renderRowAction={(row) => (
                  <UhuraRowActions actions={row.actions} />
                )}
              />
            ) : (
              <EmptyState message="Nada parado: outbox, filas e parking escoando." />
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Stations"
          badge={`${uhura?.totals.reachable ?? 0} de ${uhura?.totals.stations ?? 0} respondendo`}
          badgeAlerta={
            (uhura?.totals.reachable ?? 0) < (uhura?.totals.stations ?? 0)
          }
        >
          <div className="col-span-full">
            {view.stations.length ? (
              <DataTable
                data={view.stations}
                paginated={false}
                minWidth={760}
                getRowKey={(station) => station.name}
                columns={columns.stations}
                onRowClick={(station) => navigate(stationHref(station.name))}
                renderRowAction={(station) => (
                  <UhuraRowActions actions={stationActions(station)} />
                )}
              />
            ) : (
              <EmptyState message="Nenhuma station configurada (UHURA_STATIONS)." />
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Domínios × grupos"
          badge={view.metricsOff ? 'só overview das stations' : undefined}
          badgeAlerta={view.metricsOff}
        >
          <div className="col-span-full">
            <MatrixPanel matrix={view.matrix} />
          </div>
        </SectionCard>

        <SectionCard title="Filas legadas" badge={`${view.legacy.length}`}>
          <div className="col-span-full">
            {view.legacy.length ? (
              <DataTable
                data={view.legacy}
                paginated={false}
                minWidth={0}
                getRowKey={(legacy) => legacy.queue}
                columns={columns.legacy}
                renderRowAction={(legacy) => (
                  <UhuraRowActions
                    actions={[
                      {
                        label: 'Aposentar',
                        href: legacy.href,
                        destructive: true
                      }
                    ]}
                  />
                )}
              />
            ) : (
              <EmptyState message="Nenhuma — todas as filas já são por grupo." />
            )}
          </div>
        </SectionCard>
      </>
    )
  }

  return (
    <ContentWrapper contentHeader={commonHeaders.environment.uhura}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              <Segmented
                value={visao}
                options={VIEWS}
                onChange={(next) => navigate(viewHref(next))}
              />
              <div className="flex flex-row flex-wrap items-center gap-3">
                <span
                  className="text-[13px] font-medium"
                  style={{ color: theme.text.opacity }}
                >
                  {visao === 'syncables'
                    ? syncView
                      ? `${syncView.freshness} · atualizado ${new Date(syncablesAt).toLocaleTimeString('pt-BR')}`
                      : 'Lendo o gestor de syncables'
                    : uhura
                      ? `${uhura.totals.stations} station(s) · ${uhura.totals.parking.toLocaleString('pt-BR')} em parking · atualizado ${new Date(uhura.collectedAt).toLocaleTimeString('pt-BR')}`
                      : 'Lendo o barramento'}
                </span>
                {visao === 'syncables' ? (
                  <RefreshButton
                    onClick={() => getSyncables()}
                    loading={loadingSyncables || refreshingSyncables}
                  />
                ) : (
                  <RefreshButton
                    onClick={() => getUhura()}
                    loading={loadingUhura || refreshingUhura}
                  />
                )}
              </div>
            </div>

            {visao === 'syncables' ? (
              <SyncablesPanel view={syncView} loading={loadingSyncables} />
            ) : (
              sections()
            )}
          </div>
        </div>

        {!action && sheet === 'station' && (
          <StationSheet
            name={params.get('station') ?? ''}
            snapshot={uhura}
            loadingSnapshot={loadingUhura}
            now={now}
          />
        )}
        {!action && sheet === 'parking' && (
          <ParkingSheet
            station={params.get('station') ?? ''}
            domain={params.get('domain') ?? ''}
            group={params.get('group') ?? ''}
          />
        )}
        {!action && sheet === 'fila' && (
          <CellSheet
            domain={params.get('domain') ?? ''}
            group={params.get('group') ?? ''}
            snapshot={uhura}
            loadingSnapshot={loadingUhura}
          />
        )}
        {action && (
          <ActionModal
            key={params.toString()}
            parsed={action}
            snapshot={uhura}
            loadingSnapshot={loadingUhura}
            onDone={() => getUhura()}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default UhuraPage
