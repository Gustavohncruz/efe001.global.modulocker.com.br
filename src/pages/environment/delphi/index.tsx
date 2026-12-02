import { useEffect, useMemo, useState } from 'react'
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  EmptyState,
  HorizontalScrollHint,
  IconTextButton,
  RefreshButton,
  Segmented,
  SkeletonCard
} from '@/components/common'
import { commonHeaders } from '@/helpers/headers'
import { ChartCard, KpiItem, SectionCard } from '@/pages/dashboard/components'
import type { DelphiWindow } from '@/pages/environment/types'
import { useAppDataStore } from '@/store'
import { useTheme, withAlpha } from '@/theme'
import {
  AlarmsPanel,
  DeployPanel,
  MigrationsPanel,
  EventsPanel,
  HistoryPanel,
  RestartModal,
  ServiceCharts,
  StacksPanel,
  TerminationsByDay,
  TerminationsHeatmap,
  historyColumns,
  serviceColumns
} from './components'
import {
  KPI_LABELS,
  INSTALL_ENDPOINT,
  RESTART_ENDPOINT,
  WINDOWS,
  alarmSummary,
  formatDateTime,
  formatTime,
  historyRows,
  kpis,
  resolveService,
  serviceRows,
  windowLabel,
  type ServiceRow
} from './helpers'
import { DELPHI_TABS, useDelphiTab } from './hooks'
import {
  useServicesGetDelphiHosts,
  useServicesGetDelphiOverview,
  useServicesGetDelphiSeries
} from './services'

const STALE_AFTER_MS = 3 * 60_000

const DelphiPage = () => {
  const { theme, isMobile } = useTheme()
  const { endpoints } = useAppDataStore()
  const canRestart = endpoints?.includes(RESTART_ENDPOINT) ?? false
  const canInstall = endpoints?.includes(INSTALL_ENDPOINT) ?? false
  const { tab, setTab } = useDelphiTab()

  const { hosts, loadingHosts } = useServicesGetDelphiHosts()
  const [chosenHost, setHostId] = useState<string>()
  const hostId = chosenHost ?? hosts[0]?.id

  const { overview, getOverview, loadingOverview, refreshingOverview } =
    useServicesGetDelphiOverview(hostId)
  const [timeWindow, setTimeWindow] = useState<DelphiWindow>('24h')
  const [chosenService, setChosenService] = useState<string>()
  const [restarting, setRestarting] = useState<ServiceRow | null>(null)

  const serviceNames = useMemo(
    () => overview?.services.map((s) => s.name) ?? [],
    [overview]
  )
  const selected = resolveService(serviceNames, chosenService)
  const { series, loadingSeries } = useServicesGetDelphiSeries(
    hostId,
    selected,
    timeWindow
  )

  const [clock, setClock] = useState(0)
  useEffect(() => {
    const tick = () => setClock(Date.now())
    tick()
    const timer = setInterval(tick, 30_000)
    return () => clearInterval(timer)
  }, [overview])

  const collectedAt = overview?.host.lastCollectedAt
    ? Date.parse(overview.host.lastCollectedAt)
    : 0
  const now = collectedAt || clock

  const view = useMemo(
    () =>
      overview
        ? {
            kpis: kpis(overview),
            services: serviceRows(overview.services, now),
            history: historyRows(overview, now),
            stale:
              !collectedAt ||
              (clock > 0 && clock - collectedAt > STALE_AFTER_MS)
          }
        : null,
    [overview, now, collectedAt, clock]
  )
  const columns = useMemo(
    () => ({ services: serviceColumns(theme), history: historyColumns(theme) }),
    [theme]
  )
  const selectedRow = view?.services.find((s) => s.name === selected)

  const overviewSections = () => {
    if ((loadingHosts || loadingOverview) && !overview)
      return (
        <>
          <SectionCard title="Indicadores" colunas={5}>
            {KPI_LABELS.map((label) => (
              <KpiItem key={label} label={label} loading />
            ))}
          </SectionCard>
          <SkeletonCard mode="section" />
        </>
      )
    if (!hosts.length)
      return (
        <EmptyState message="Nenhuma máquina Delphi configurada no ews038 (DELPHI_HOSTS)." />
      )
    if (!overview || !view)
      return (
        <EmptyState
          message="Não foi possível ler a máquina."
          icon={<IconAlertTriangle size={32} />}
        />
      )

    return (
      <>
        {view.stale && (
          <div
            className="flex items-center gap-2 rounded-[10px] border px-3 py-2 text-[13px]"
            style={{
              borderColor: withAlpha(theme.text.warning, 0.5),
              color: theme.text.warning
            }}
          >
            <IconAlertTriangle size={18} className="shrink-0" />
            <span>
              Coleta parada desde{' '}
              {formatDateTime(overview.host.lastCollectedAt)}
              {overview.host.lastCollectError
                ? `: ${overview.host.lastCollectError}`
                : ''}
              . Os números abaixo são da última coleta.
            </span>
          </div>
        )}

        <SectionCard
          title="Alarmes ativos"
          badge={alarmSummary(overview.alarms)}
          badgeAlerta={overview.alarms.some((a) => a.severity !== 'info')}
        >
          <div className="col-span-full">
            <AlarmsPanel alarms={overview.alarms} />
          </div>
        </SectionCard>

        <SectionCard title="Indicadores" colunas={5}>
          {view.kpis.map((kpi) => (
            <KpiItem
              key={kpi.label}
              label={kpi.label}
              value={kpi.value}
              note={kpi.note}
              tone={kpi.tone}
            />
          ))}
        </SectionCard>

        <SectionCard
          title="Serviços"
          badge={`${view.services.filter((s) => s.status === 'Running').length} de ${view.services.length} rodando`}
        >
          <div className="col-span-full">
            <DataTable
              data={view.services}
              paginated={false}
              minWidth={1100}
              getRowKey={(row) => row.name}
              columns={columns.services}
              onRowClick={(row) => setChosenService(row.name)}
              getRowAccentColor={(row) =>
                row.name === selected ? theme.decoration.main : undefined
              }
              renderRowAction={(row) =>
                canRestart && row.restartable ? (
                  <IconTextButton
                    icon={<IconRefresh size={16} />}
                    label={row.restartInProgress ? 'Reiniciando' : 'Reiniciar'}
                    color="secondary"
                    disabled={row.restartInProgress}
                    onClick={(event) => {
                      event.stopPropagation()
                      setRestarting(row)
                    }}
                  />
                ) : null
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Terminações · 7 dias"
          badge={`${overview.terminations.total7d} em 7 dias`}
          colunas={2}
        >
          <ChartCard title="Por hora do dia" subtitle="Hora de Brasília">
            <TerminationsHeatmap terminations={overview.terminations} />
          </ChartCard>
          <ChartCard title="Por dia" subtitle="Empilhado por serviço">
            <TerminationsByDay terminations={overview.terminations} now={now} />
          </ChartCard>
        </SectionCard>

        <SectionCard
          title={selectedRow?.label ?? 'Serviço'}
          badge={windowLabel(timeWindow)}
          colunas={2}
          actions={
            <Segmented
              value={timeWindow}
              options={WINDOWS}
              onChange={setTimeWindow}
            />
          }
        >
          <ServiceCharts series={series} loading={loadingSeries} />
        </SectionCard>

        {hostId && selected && (
          <SectionCard
            title={`Pilhas das threads paradas · ${selectedRow?.label ?? selected}`}
          >
            <div className="col-span-full">
              <StacksPanel
                key={`${hostId}/${selected}`}
                hostId={hostId}
                serviceName={selected}
                canCapture={canRestart}
              />
            </div>
          </SectionCard>
        )}

        <SectionCard
          title="Reinícios e terminações · 24 h"
          badge={`${view.history.length}`}
        >
          <div className="col-span-full">
            <DataTable
              data={view.history}
              paginated={false}
              minWidth={760}
              maxBodyHeight={420}
              getRowKey={(row) => row.key}
              columns={columns.history}
              emptyMessage="Nada terminou nem foi reiniciado em 24 h."
            />
          </div>
        </SectionCard>

        <SectionCard
          title={`Eventos · ${selectedRow?.label ?? 'todos os serviços'}`}
          badge={windowLabel(timeWindow)}
        >
          <div className="col-span-full">
            {hostId && (
              <EventsPanel
                hostId={hostId}
                timeWindow={timeWindow}
                serviceName={selected}
              />
            )}
          </div>
        </SectionCard>
      </>
    )
  }

  return (
    <ContentWrapper contentHeader={commonHeaders.environment.delphi}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              {hosts.length > 1 ? (
                <HorizontalScrollHint className="whitespace-nowrap">
                  <Segmented
                    value={hostId ?? ''}
                    options={hosts.map((h) => ({
                      value: h.id,
                      label: h.label
                    }))}
                    onChange={setHostId}
                  />
                </HorizontalScrollHint>
              ) : (
                <span className="text-sm font-semibold">
                  {overview
                    ? `${overview.host.label} · ${overview.host.instanceId}`
                    : hosts[0]?.label}
                </span>
              )}
              <div className="flex flex-row flex-wrap items-center gap-3">
                <span
                  className="text-[13px] font-medium"
                  style={{ color: theme.text.opacity }}
                >
                  {overview?.host.lastCollectedAt
                    ? `Coleta a cada minuto · última às ${formatTime(overview.host.lastCollectedAt)}`
                    : 'Lendo a máquina'}
                </span>
                <RefreshButton
                  onClick={() => getOverview()}
                  loading={loadingOverview || refreshingOverview}
                />
              </div>
            </div>

            <div>
              <Segmented
                variant={isMobile ? 'pills' : 'track'}
                value={tab}
                options={DELPHI_TABS}
                onChange={setTab}
              />
            </div>

            {tab === 'historico' && hostId ? (
              <HistoryPanel
                hostId={hostId}
                hostLabel={overview?.host.label ?? hosts[0]?.label ?? 'delphi'}
                services={serviceNames}
              />
            ) : tab === 'deploy' && hostId ? (
              <DeployPanel
                key={hostId}
                hostId={hostId}
                canInstall={canInstall}
              />
            ) : tab === 'migracoes' && hostId ? (
              <MigrationsPanel key={hostId} hostId={hostId} />
            ) : (
              overviewSections()
            )}
          </div>
        </div>

        {restarting && hostId && overview && (
          <RestartModal
            hostId={hostId}
            hostLabel={overview.host.label}
            service={restarting}
            onClose={() => setRestarting(null)}
            onDone={() => getOverview()}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default DelphiPage
