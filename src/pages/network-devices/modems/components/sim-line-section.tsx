import { useMemo, type FC, type ReactNode } from 'react'
import dayjs from 'dayjs'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconDeviceSim } from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  RefreshButton,
  SkeletonCard,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import { ChartCard, KpiItem, SectionCard } from '@/pages/dashboard/components'
import { usePalette, useTheme } from '@/theme'
import type {
  IModemSimLine,
  ISimLineConnection,
  ISimLineCycle,
  ISimLineCycleDay
} from '../../types'
import { formatDateTime } from './status'

const mb = (value: number | null | undefined) =>
  value === null || value === undefined
    ? '-'
    : `${value.toLocaleString('pt-BR', { maximumFractionDigits: value < 10 ? 2 : 1 })} MB`

const percent = (value: number | null | undefined) =>
  value === null || value === undefined
    ? '-'
    : `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

const date = (value: string | null | undefined) =>
  value ? dayjs(value).format('DD/MM/YYYY') : '-'

const yesNo = (value: boolean | null | undefined) =>
  value === null || value === undefined ? '-' : value ? 'Sim' : 'Não'

const connectionColumns: DataTableColumn<ISimLineConnection>[] = [
  {
    id: 'startedAt',
    header: 'Início',
    cell: (row) => (
      <span className="tabular-nums">{formatDateTime(row.startedAt)}</span>
    )
  },
  {
    id: 'endedAt',
    header: 'Fim',
    cell: (row) =>
      row.endedAt ? (
        <span className="tabular-nums">{formatDateTime(row.endedAt)}</span>
      ) : (
        <StatusBadge tone="success" dot>
          Conectado
        </StatusBadge>
      )
  },
  { id: 'duration', header: 'Duração', cell: (row) => row.duration ?? '-' },
  { id: 'trafficMb', header: 'Tráfego', cell: (row) => mb(row.trafficMb) },
  {
    id: 'apn',
    header: 'APN',
    cell: (row) => <span className="font-mono">{row.apn ?? '-'}</span>
  },
  {
    id: 'ip',
    header: 'IP',
    cell: (row) => <span className="font-mono">{row.ip ?? '-'}</span>
  },
  {
    id: 'technology',
    header: 'Tecnologia',
    cell: (row) => row.technology ?? '-'
  },
  { id: 'endReason', header: 'Término', cell: (row) => row.endReason ?? '-' }
]

interface FieldProps {
  label: string
  children: ReactNode
}

const Field: FC<FieldProps> = ({ label, children }) => {
  const { theme } = useTheme()

  return (
    <div className="flex min-w-0 flex-col">
      <span className="text-xs" style={{ color: theme.text.opacity }}>
        {label}
      </span>
      <span className="break-words">{children || '-'}</span>
    </div>
  )
}

interface CycleChartProps {
  days: ISimLineCycleDay[]
  planMb: number | null
}

/** Consumo acumulado do ciclo atual, a previsão até o fim dele e o plano. */
const CycleChart: FC<CycleChartProps> = ({ days, planMb }) => {
  // ApexCharts precisa de cor real; `theme` só entrega variáveis CSS.
  const palette = usePalette()

  const series = useMemo(
    () => [
      {
        name: 'Consumo',
        data: days.map((d) => ({ x: d.day, y: d.consumptionMb }))
      },
      {
        name: 'Previsão',
        data: days.map((d) => ({ x: d.day, y: d.forecastMb }))
      }
    ],
    [days]
  )

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'area',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent'
      },
      colors: [palette.text.success ?? '#27CE88', palette.text.opacity],
      stroke: { curve: 'straight', width: [2, 2], dashArray: [0, 5] },
      fill: { type: 'solid', opacity: [0.25, 0] },
      dataLabels: { enabled: false },
      grid: { borderColor: palette.border.primary, strokeDashArray: 3 },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        labels: { colors: palette.text.primary },
        markers: { strokeWidth: 0 }
      },
      annotations: planMb
        ? {
            yaxis: [
              {
                y: planMb,
                borderColor: '#FF6500',
                label: {
                  text: `Plano ${mb(planMb)}`,
                  style: { color: '#fff', background: '#FF6500' }
                }
              }
            ]
          }
        : undefined,
      xaxis: {
        type: 'category',
        labels: {
          formatter: (value: string) => dayjs(value).format('DD/MM'),
          style: { fontSize: '10px', colors: palette.text.opacity }
        },
        tickAmount: 10,
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        max: planMb ? (max: number) => Math.max(max, planMb) * 1.05 : undefined,
        labels: {
          style: { colors: palette.text.opacity },
          formatter: (value: number) => mb(value)
        }
      },
      tooltip: { theme: 'dark', y: { formatter: (value: number) => mb(value) } }
    }),
    [palette, planMb]
  )

  return (
    <ReactApexChart
      options={options}
      series={series}
      type="area"
      height={260}
    />
  )
}

interface CyclesChartProps {
  cycles: ISimLineCycle[]
}

/** Consumo de cada um dos últimos ciclos, do mais antigo ao atual. */
const CyclesChart: FC<CyclesChartProps> = ({ cycles }) => {
  const palette = usePalette()

  const chronological = useMemo(() => [...cycles].reverse(), [cycles])

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'bar',
        toolbar: { show: false },
        background: 'transparent'
      },
      colors: [palette.text.success ?? '#27CE88'],
      plotOptions: { bar: { columnWidth: '45%', borderRadius: 3 } },
      dataLabels: { enabled: false },
      grid: { borderColor: palette.border.primary, strokeDashArray: 3 },
      xaxis: {
        categories: chronological.map((c) => c.month),
        labels: { style: { colors: palette.text.opacity } },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        labels: {
          style: { colors: palette.text.opacity },
          formatter: (value: number) => mb(value)
        }
      },
      tooltip: { theme: 'dark', y: { formatter: (value: number) => mb(value) } }
    }),
    [palette, chronological]
  )

  return (
    <ReactApexChart
      options={options}
      series={[
        {
          name: 'Consumo',
          data: chronological.map((c) => c.consumptionMb ?? 0)
        }
      ]}
      type="bar"
      height={260}
    />
  )
}

interface SimLineSectionProps {
  simLine: IModemSimLine | undefined
  loading: boolean
  validating: boolean
  refetch: () => void
}

/**
 * O que a Virtueyes sabe da linha do modem.
 *
 * Os dados são o último retrato gravado pelo ews045; a tela não fala com a
 * Virtueyes. Retrato velho ou ausente vira leitura na fila, e o serviço da
 * página volta a perguntar enquanto ela não termina.
 */
const SimLineSection: FC<SimLineSectionProps> = ({
  simLine,
  loading,
  validating,
  refetch
}) => {
  const { theme } = useTheme()

  const summary = simLine?.summary
  const availability = simLine?.availability

  const badge = simLine?.refreshing
    ? 'consultando a Virtueyes…'
    : simLine?.fetchedAt
      ? `lida em ${formatDateTime(simLine.fetchedAt)}`
      : undefined

  const body = (() => {
    if (loading || !simLine) return <SkeletonCard mode="list" lineCount={6} />

    if (!simLine.configured)
      return (
        <EmptyState
          message="Integração com a Virtueyes não configurada"
          icon={<IconDeviceSim size={32} />}
        />
      )

    if (!simLine.iccid)
      return (
        <EmptyState
          message="Modem sem ICCID cadastrado"
          icon={<IconDeviceSim size={32} />}
        />
      )

    if (!summary)
      return simLine.refreshing ? (
        <SkeletonCard mode="list" lineCount={6} />
      ) : (
        <EmptyState
          message="Ainda sem leitura da linha"
          icon={<IconDeviceSim size={32} />}
        />
      )

    return null
  })()

  const location = simLine?.location
  const cell = location
    ? [
        location.radio,
        location.mcc && location.mnc ? `${location.mcc}-${location.mnc}` : null,
        location.lac ? `LAC ${location.lac}` : null,
        location.cellId ? `célula ${location.cellId}` : null
      ]
        .filter(Boolean)
        .join(' · ')
    : null

  return (
    <SectionCard
      title="Linha (Virtueyes)"
      badge={badge}
      actions={
        <RefreshButton onClick={refetch} loading={validating} desktopOnly />
      }
    >
      {simLine?.error ? (
        <div
          className="col-span-full text-sm"
          style={{ color: theme.text.error }}
        >
          A última leitura falhou
          {simLine.attemptedAt
            ? ` em ${formatDateTime(simLine.attemptedAt)}`
            : ''}
          : {simLine.error}
          {summary ? '. Os dados abaixo são da leitura anterior.' : ''}
        </div>
      ) : null}

      {body ? (
        <div className="col-span-full min-w-0">{body}</div>
      ) : summary ? (
        <>
          <KpiItem
            label="Situação na rede"
            value={
              summary.online === null
                ? '-'
                : summary.online
                  ? 'Online'
                  : 'Offline'
            }
            tone={summary.online ? 'ok' : 'critico'}
            note={
              summary.sessionStartedAt && !summary.sessionEndedAt
                ? `conectado desde ${formatDateTime(summary.sessionStartedAt)}`
                : summary.lastEventAt
                  ? `último evento ${formatDateTime(summary.lastEventAt)}`
                  : undefined
            }
          />
          <KpiItem
            label="Consumo do ciclo"
            value={mb(summary.consumptionMb)}
            tone="neutro"
            note={`${percent(summary.consumptionPct)} de ${mb(summary.planMb)}`}
          />
          <KpiItem
            label="Saldo"
            value={mb(summary.balanceMb)}
            tone="neutro"
            note={`previsão do ciclo ${mb(summary.forecastMb)}`}
          />
          <KpiItem
            label="Online nas últimas 24 h"
            value={percent(availability?.onlinePct)}
            tone={
              availability?.onlinePct === null ||
              availability?.onlinePct === undefined
                ? 'neutro'
                : availability.onlinePct >= 90
                  ? 'ok'
                  : 'atencao'
            }
            note={
              availability?.onlineHours !== null &&
              availability?.onlineHours !== undefined
                ? `${availability.onlineHours} h de ${availability.totalHours ?? 24} h`
                : undefined
            }
          />

          <div className="col-span-full grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 text-sm md:grid-cols-4">
            <Field label="Número">{summary.msisdn}</Field>
            <Field label="ICCID">
              <span className="font-mono">{summary.iccid}</span>
            </Field>
            <Field label="IMSI">
              <span className="font-mono">{summary.imsi}</span>
            </Field>
            <Field label="IMEI">
              <span className="font-mono">{summary.imei}</span>
            </Field>
            <Field label="Operadora">
              {[
                summary.operator,
                summary.network !== summary.operator ? summary.network : null
              ]
                .filter(Boolean)
                .join(' · ')}
            </Field>
            <Field label="Tecnologia">{summary.technology}</Field>
            <Field label="IP">
              <span className="font-mono">{summary.ip}</span>
            </Field>
            <Field label="Situação do chip">
              {[
                summary.status,
                summary.traffic
                  ? `tráfego ${summary.traffic.toLowerCase()}`
                  : null
              ]
                .filter(Boolean)
                .join(' · ')}
            </Field>
            <Field label="Plano">
              {[mb(summary.planMb), summary.planType]
                .filter(Boolean)
                .join(' · ')}
            </Field>
            <Field label="Produto">{summary.product}</Field>
            <Field label="Valor do plano">
              {summary.planValue === null
                ? '-'
                : summary.planValue.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  })}
            </Field>
            <Field label="Tipo do chip">{summary.simType}</Field>
            <Field label="Hoje">
              {`${mb(summary.consumptionTodayMb)} · ${summary.connectionsToday ?? '-'} conexões`}
            </Field>
            <Field label="Envio de SMS">{yesNo(summary.smsEnabled)}</Field>
            <Field label="Ativação">{date(summary.activatedAt)}</Field>
            <Field label="Fim do contrato">
              {date(summary.contractEndsAt)}
            </Field>
            <Field label="Nome na Virtueyes">{summary.name}</Field>
            <Field label="Observações">{summary.notes}</Field>
            <Field label="Equipamento">
              {[summary.deviceBrand, summary.deviceModel]
                .filter(Boolean)
                .join(' · ')}
            </Field>
            <Field label="Última célula">
              {cell || null}
              {location?.latitude !== null && location?.latitude !== undefined
                ? ` (${location.latitude}, ${location.longitude})`
                : ''}
            </Field>
          </div>

          <div className="col-span-full grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-2">
            <ChartCard
              title="Consumo do ciclo atual"
              subtitle="Acumulado no ciclo; a linha tracejada é a previsão da Virtueyes"
            >
              {simLine?.cycle?.length ? (
                <CycleChart days={simLine.cycle} planMb={summary.planMb} />
              ) : (
                <EmptyState message="Sem consumo no ciclo" />
              )}
            </ChartCard>
            <ChartCard
              title="Últimos ciclos"
              subtitle="Consumo total de cada ciclo"
            >
              {simLine?.cycles?.length ? (
                <CyclesChart cycles={simLine.cycles} />
              ) : (
                <EmptyState message="Sem ciclos anteriores" />
              )}
            </ChartCard>
          </div>

          <div className="col-span-full min-w-0">
            <ChartCard
              title="Conexões na operadora (24 h)"
              subtitle="Sessões de dados da linha, como a Virtueyes registrou"
            >
              {simLine?.connections?.length ? (
                <DataTable
                  data={simLine.connections}
                  getRowKey={(row) => `${row.startedAt}-${row.ip}`}
                  minWidth={0}
                  pageSize={10}
                  columns={connectionColumns}
                />
              ) : (
                <EmptyState message="Sem sessão de dados nas últimas 24 h" />
              )}
            </ChartCard>
          </div>
        </>
      ) : null}
    </SectionCard>
  )
}

export { SimLineSection }
