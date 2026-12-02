import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { IconPlugConnected } from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  RefreshButton,
  SkeletonCard,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { ChartCard, KpiItem, SectionCard } from '@/pages/dashboard/components'
import {
  DeviceTimeline,
  type TimelineLane
} from '@/pages/dashboard/park-evo/components'
import { formatDuration } from '@/pages/dashboard/park-evo/helpers'
import { PeriodToggleGroup } from '@/pages/condominiums/dashboard/components'
import type { ModemConnectionPeriod } from '../../types'
import {
  LiveStatusSection,
  ModemCard,
  SimLineSection,
  UsageSection,
  formatDateTime
} from '../components'
import {
  useServicesInstallationSites,
  useServicesModem,
  useServicesModemConnection,
  useServicesModemLiveStatus,
  useServicesModemSimLine
} from '../services'
import {
  CONNECTION_PERIODS,
  brokerIntervals,
  disconnectReasonLabel,
  keepaliveIntervals,
  sessionRows,
  toStateChanges,
  type ModemSessionRow
} from './helpers'

const percent = (value: number | null | undefined) =>
  value === null || value === undefined
    ? '-'
    : `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

const sessionColumns: DataTableColumn<ModemSessionRow>[] = [
  {
    id: 'connectedAt',
    header: 'Conectou',
    cell: (row) => (
      <span className="tabular-nums">{formatDateTime(row.connectedAt)}</span>
    )
  },
  {
    id: 'disconnectedAt',
    header: 'Desconectou',
    cell: (row) =>
      row.disconnectedAt ? (
        <span className="tabular-nums">
          {formatDateTime(row.disconnectedAt)}
          {row.disconnectEstimated ? ' (estimado)' : ''}
        </span>
      ) : (
        <StatusBadge tone="success" dot>
          Conectado
        </StatusBadge>
      )
  },
  {
    id: 'duration',
    header: 'Duração',
    cell: (row) =>
      `${formatDuration(row.durationSeconds)}${row.disconnectedAt ? '' : ' (atual)'}`
  },
  {
    id: 'reason',
    header: 'Motivo',
    cell: (row) => (row.disconnectedAt ? disconnectReasonLabel(row) : '-')
  },
  {
    id: 'ipAddress',
    header: 'IP',
    cell: (row) => <span className="font-mono">{row.ipAddress ?? '-'}</span>
  }
]

const NetworkDevicesModemsDashboard = () => {
  const { id } = useParams()

  const listPath = useOriginPath('/network-devices/modems')

  const [period, setPeriod] = useState<ModemConnectionPeriod>('24h')

  const { modem, loadingModem, refetchModem } = useServicesModem(id, !!id)
  const { sites, refetchSites } = useServicesInstallationSites()
  const {
    connection,
    loadingConnection,
    refreshingConnection,
    refetchConnection
  } = useServicesModemConnection(id, period)
  const { simLine, loadingSimLine, validatingSimLine, refetchSimLine } =
    useServicesModemSimLine(id)
  const { liveStatus, loadingLiveStatus, readingLiveStatus, rereadLiveStatus } =
    useServicesModemLiveStatus(id)

  const header = useMemo(
    () =>
      childHeader(commonHeaders.networkDevices.modems, {
        title: modem?.serialNumber
          ? `Painel do modem ${modem.serialNumber}`
          : 'Painel do modem',
        goBack: listPath
      }),
    [modem?.serialNumber, listPath]
  )

  const lanes = useMemo<TimelineLane[]>(() => {
    if (!connection) return []
    const { coveredFrom, from, to } = connection
    return [
      {
        label: 'Broker',
        ligado: 'conectado',
        desligado: 'desconectado',
        changes: toStateChanges(
          brokerIntervals(connection.sessions, to),
          coveredFrom,
          from,
          to
        )
      },
      {
        label: 'Keepalive',
        ligado: 'em dia',
        desligado: 'sem keepalive',
        changes: toStateChanges(
          keepaliveIntervals(connection.keepalive, to),
          coveredFrom,
          from,
          to
        )
      }
    ]
  }, [connection])

  const rows = useMemo(
    () => (connection ? sessionRows(connection.sessions, connection.to) : []),
    [connection]
  )

  const summary = connection?.summary
  const fetching = loadingConnection || refreshingConnection

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingModem || !modem ? (
          <SkeletonCard mode="list" lineCount={6} />
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
            <div className="min-w-0">
              <ModemCard
                data={modem}
                site={sites.find((item) => item.id === modem.siteId)}
                refetch={() => {
                  refetchModem()
                  refetchSites()
                }}
              />
            </div>

            <div className="flex min-w-0 flex-col gap-4">
              <SectionCard
                title="Conexão"
                actions={
                  <div className="flex items-center gap-2">
                    <PeriodToggleGroup<ModemConnectionPeriod>
                      value={period}
                      onChange={setPeriod}
                      periods={CONNECTION_PERIODS}
                    />
                    <RefreshButton
                      onClick={() => refetchConnection()}
                      loading={fetching}
                      desktopOnly
                    />
                  </div>
                }
              >
                <KpiItem
                  label="Conectado ao broker"
                  value={percent(summary?.brokerConnectedPct)}
                  tone="ok"
                  loading={loadingConnection}
                  note={
                    summary?.brokerLongestOutageS
                      ? `maior queda de ${formatDuration(summary.brokerLongestOutageS)}`
                      : undefined
                  }
                />
                <KpiItem
                  label="Quedas do broker"
                  value={summary?.disconnects ?? '-'}
                  tone="atencao"
                  loading={loadingConnection}
                />
                <KpiItem
                  label="Keepalive em dia"
                  value={percent(summary?.keepalivePct)}
                  tone="ok"
                  loading={loadingConnection}
                  note={
                    summary?.keepaliveLongestGapS
                      ? `maior buraco de ${formatDuration(summary.keepaliveLongestGapS)}`
                      : undefined
                  }
                />
                <KpiItem
                  label="Buracos no keepalive"
                  value={summary?.keepaliveGaps ?? '-'}
                  tone="atencao"
                  loading={loadingConnection}
                />

                <div className="col-span-full flex min-w-0 flex-col gap-3">
                  <ChartCard
                    title="Linha do tempo"
                    subtitle={
                      connection?.coveredFrom &&
                      new Date(connection.coveredFrom) >
                        new Date(connection.from)
                        ? `Há registro desde ${formatDateTime(connection.coveredFrom)}; antes disso a faixa fica vazia`
                        : 'Cada faixa é um período entre mudanças de estado; passe o mouse para ver a duração'
                    }
                  >
                    {connection ? (
                      <DeviceTimeline
                        lanes={lanes}
                        from={connection.from}
                        to={connection.to}
                        loading={loadingConnection}
                      />
                    ) : (
                      <SkeletonCard mode="chart" />
                    )}
                  </ChartCard>
                </div>
              </SectionCard>

              <SectionCard
                title="Conexões ao broker"
                badge={
                  connection ? `${rows.length} no período` : undefined
                }
              >
                <div className="col-span-full min-w-0">
                  {loadingConnection ? (
                    <SkeletonCard mode="list" lineCount={4} />
                  ) : rows.length ? (
                    <DataTable
                      data={rows}
                      getRowKey={(row) => row.connectedAt}
                      minWidth={0}
                      pageSize={20}
                      columns={sessionColumns}
                    />
                  ) : (
                    <EmptyState
                      message="Sem conexão ao broker registrada no período"
                      icon={<IconPlugConnected size={32} />}
                    />
                  )}
                </div>
              </SectionCard>

              <SimLineSection
                simLine={simLine}
                loading={loadingSimLine}
                validating={validatingSimLine}
                refetch={refetchSimLine}
              />

              <LiveStatusSection
                status={liveStatus}
                loading={loadingLiveStatus}
                reading={readingLiveStatus}
                reread={rereadLiveStatus}
              />

              <UsageSection modemId={id} />
            </div>
          </div>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default NetworkDevicesModemsDashboard
