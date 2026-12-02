import { useMemo, useRef, useState, type ReactNode } from 'react'
import dayjs from 'dayjs'
import {
  IconActivity,
  IconCalendarStats,
  IconPencil,
  IconRoute,
  IconTrash,
  IconWebhook,
  IconWebhookOff
} from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  DataTable,
  MovementChart,
  RefreshButton,
  RowOptions,
  SkeletonCard
} from '@/components/common'
import { Select } from '@/components/form'
import { commonHeaders } from '@/helpers/headers'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import type { IHookCall, IHookRoute } from '@/pages/environment/types'
import { useTheme } from '@/theme'
import {
  CallSheet,
  ModalRemoveRoute,
  ModalRoute,
  callColumns,
  routeColumns
} from './components'
import { hookKpis, hourlySeries, type HookKpiKey } from './helpers'
import { useServicesGetHookCalls, useServicesGetHookOverview } from './services'

const CALLS_PAGE_SIZE = 20
const ALL_ROUTES = ''

const KPI_ICONS: Record<HookKpiKey, ReactNode> = {
  routes: <IconRoute size={21} />,
  calls24h: <IconActivity size={21} />,
  calls7d: <IconCalendarStats size={21} />,
  silent: <IconWebhookOff size={21} />
}

const EnvironmentHooksPage = () => {
  const { theme } = useTheme()

  const [editing, setEditing] = useState<{ route?: IHookRoute }>()
  const [removing, setRemoving] = useState<IHookRoute>()
  const [callDetail, setCallDetail] = useState<IHookCall>()
  const [callsArg, setCallsArg] = useState(ALL_ROUTES)
  const callsRef = useRef<HTMLDivElement>(null)
  const [callsPage, setCallsPage] = useState({
    offset: 0,
    limit: CALLS_PAGE_SIZE
  })

  const {
    hookRouteRows,
    hookStats,
    getHookRoutes,
    getHookStats,
    loadingHookRoutes,
    loadingHookStats,
    refreshingHookRoutes,
    refreshingHookStats
  } = useServicesGetHookOverview()
  const {
    hookCalls,
    hookCallsTotal,
    getHookCalls,
    loadingHookCalls,
    refreshingHookCalls
  } = useServicesGetHookCalls({ arg: callsArg, ...callsPage })

  const fetchingHookRoutes = loadingHookRoutes || refreshingHookRoutes
  const fetchingHookStats = loadingHookStats || refreshingHookStats
  const fetchingHookCalls = loadingHookCalls || refreshingHookCalls

  const kpis = useMemo(() => hookKpis(hookRouteRows), [hookRouteRows])
  const hourly = useMemo(() => hourlySeries(hookStats), [hookStats])

  const columns = useMemo(
    () => ({ routes: routeColumns(theme), calls: callColumns(theme) }),
    [theme]
  )

  const routeOptions = useMemo(
    () => [
      { value: ALL_ROUTES, label: 'Todas as rotas' },
      ...hookRouteRows.map((row) => ({ value: row.arg, label: row.arg }))
    ],
    [hookRouteRows]
  )

  const refresh = () => {
    getHookRoutes()
    getHookStats()
    getHookCalls()
  }

  const showCalls = (arg: string) => {
    setCallsArg(arg)
    setCallsPage((page) => ({ ...page, offset: 0 }))
  }

  const goToCalls = (arg: string) => {
    showCalls(arg)
    callsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <ContentWrapper contentHeader={commonHeaders.environment.hooks}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              <span
                className="text-[13px] font-medium"
                style={{ color: theme.text.opacity }}
              >
                {hookStats
                  ? `${hookRouteRows.length} rota(s) · atualizado ${dayjs(hookStats.generatedAt).format('HH:mm')}`
                  : 'Lendo as rotas de entrada'}
              </span>
              <RefreshButton
                onClick={refresh}
                loading={
                  fetchingHookRoutes || fetchingHookStats || fetchingHookCalls
                }
              />
            </div>

            <SectionCard title="Indicadores" colunas={4}>
              {kpis.map((kpi) => (
                <KpiItem
                  key={kpi.key}
                  label={kpi.label}
                  value={kpi.value}
                  note={kpi.note}
                  tone={kpi.tone}
                  loading={loadingHookRoutes || loadingHookStats}
                  icon={KPI_ICONS[kpi.key]}
                />
              ))}
            </SectionCard>

            <SectionCard title="Chamadas por hora" badge="últimas 24 h">
              <div className="col-span-full">
                {loadingHookStats ? (
                  <SkeletonCard mode="chart" />
                ) : (
                  <MovementChart
                    labels={hourly.labels}
                    series={hourly.series}
                  />
                )}
              </div>
            </SectionCard>

            <SectionCard
              title="Rotas de entrada"
              badge={`${hookRouteRows.length}`}
              actions={
                <AddItemButton
                  label="+ Nova rota"
                  onClick={() => setEditing({})}
                />
              }
            >
              <div className="col-span-full">
                <DataTable
                  data={hookRouteRows}
                  loading={fetchingHookRoutes}
                  paginated={false}
                  minWidth={1100}
                  getRowKey={(row) => row.id}
                  columns={columns.routes}
                  onRowClick={(row) => setEditing({ route: row })}
                  emptyMessage="Nenhuma rota de entrada configurada."
                  renderRowAction={(row) => (
                    <RowOptions
                      items={[
                        {
                          Icon: <IconPencil size={16} />,
                          label: 'Editar',
                          fn: () => setEditing({ route: row })
                        },
                        {
                          Icon: <IconWebhook size={16} />,
                          label: 'Ver chamadas',
                          fn: () => goToCalls(row.arg)
                        },
                        {
                          Icon: <IconTrash size={16} />,
                          label: 'Remover',
                          fn: () => setRemoving(row)
                        }
                      ]}
                    />
                  )}
                />
              </div>
            </SectionCard>

            <div ref={callsRef}>
              <SectionCard
                title="Últimas chamadas"
                actions={
                  <div className="w-56">
                    <Select
                      value={callsArg}
                      options={routeOptions}
                      onChange={showCalls}
                      searchable
                    />
                  </div>
                }
              >
                <div className="col-span-full">
                  <DataTable
                    data={hookCalls}
                    loading={fetchingHookCalls}
                    paginationInfo={{
                      ...callsPage,
                      size: hookCalls.length,
                      total: hookCallsTotal
                    }}
                    onPaginationChange={(offset, limit) =>
                      setCallsPage({ offset, limit })
                    }
                    minWidth={900}
                    getRowKey={(row) => row.id}
                    columns={columns.calls}
                    onRowClick={setCallDetail}
                    emptyMessage="Nenhuma chamada registrada."
                    skeletonCount={20}
                  />
                </div>
              </SectionCard>
            </div>
          </div>
        </div>

        <ModalRoute
          open={!!editing}
          route={editing?.route}
          onClose={() => setEditing(undefined)}
          onSaved={refresh}
        />
        <ModalRemoveRoute
          route={removing}
          onClose={() => setRemoving(undefined)}
          onRemoved={refresh}
        />
        <CallSheet call={callDetail} onClose={() => setCallDetail(undefined)} />
      </PageContent>
    </ContentWrapper>
  )
}

export default EnvironmentHooksPage
