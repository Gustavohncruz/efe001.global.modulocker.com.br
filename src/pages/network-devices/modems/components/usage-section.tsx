import { useMemo, useState, type FC } from 'react'
import dayjs from 'dayjs'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { EmptyState, RefreshButton, SkeletonCard } from '@/components/common'
import { ChartCard, KpiItem, SectionCard } from '@/pages/dashboard/components'
import { PeriodToggleGroup } from '@/pages/condominiums/dashboard/components'
import { usePalette } from '@/theme'
import type { IModemUsageSeries, ModemConnectionPeriod } from '../../types'
import { useServicesModemUsage } from '../services'
import { formatBytes } from './status'

const DOWNLOAD = '#3B82F6'
const UPLOAD = '#FF6500'

const PERIODS: readonly ModemConnectionPeriod[] = ['24h', '7d', '15d', '30d']

const PERIOD_DAYS: Record<ModemConnectionPeriod, number> = {
  '24h': 1,
  '7d': 7,
  '15d': 15,
  '30d': 30
}

interface UsageChartProps {
  usage: IModemUsageSeries
}

/** Download e upload empilhados, somados desde o início do período. */
const UsageChart: FC<UsageChartProps> = ({ usage }) => {
  // ApexCharts precisa de cor real; `theme` só entrega variáveis CSS.
  const palette = usePalette()

  const series = useMemo(
    () => [
      {
        name: 'Download',
        data: usage.series.map((p) => ({
          x: new Date(p.at).getTime(),
          y: p.rxBytesWan
        }))
      },
      {
        name: 'Upload',
        data: usage.series.map((p) => ({
          x: new Date(p.at).getTime(),
          y: p.txBytesWan
        }))
      }
    ],
    [usage.series]
  )

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'area',
        stacked: true,
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent'
      },
      colors: [DOWNLOAD, UPLOAD],
      stroke: { curve: 'straight', width: 2 },
      fill: { type: 'solid', opacity: 0.2 },
      dataLabels: { enabled: false },
      grid: { borderColor: palette.border.primary, strokeDashArray: 3 },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        labels: { colors: palette.text.primary },
        markers: { strokeWidth: 0 }
      },
      annotations: {
        xaxis: usage.resetsAt.map((at) => ({
          x: new Date(at).getTime(),
          borderColor: palette.text.warning,
          strokeDashArray: 4,
          label: {
            text: `reinício ${dayjs(at).format('DD/MM HH:mm')}`,
            orientation: 'horizontal',
            style: { color: '#011E3D', background: palette.text.warning }
          }
        }))
      },
      xaxis: {
        type: 'datetime',
        labels: {
          datetimeUTC: false,
          style: { fontSize: '10px', colors: palette.text.opacity }
        },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        labels: {
          style: { colors: palette.text.opacity },
          formatter: (value: number) => formatBytes(value)
        }
      },
      tooltip: {
        theme: 'dark',
        x: { format: 'dd/MM HH:mm' },
        y: { formatter: (value: number) => formatBytes(value) }
      }
    }),
    [palette, usage.resetsAt]
  )

  return (
    <ReactApexChart
      options={options}
      series={series}
      type="area"
      height={300}
    />
  )
}

interface UsageSectionProps {
  modemId: string | undefined
}

/**
 * Consumo móvel pelos contadores do aparelho, da telemetria já gravada.
 *
 * O contador zera no boot, então o total é piso quando houve reinício: o
 * tráfego entre a última amostra e o desligamento ninguém mediu.
 */
const UsageSection: FC<UsageSectionProps> = ({ modemId }) => {
  const [period, setPeriod] = useState<ModemConnectionPeriod>('30d')

  // Fixo por período: um `from` novo a cada render viraria uma requisição nova.
  const from = useMemo(
    () =>
      dayjs()
        .startOf('minute')
        .subtract(PERIOD_DAYS[period], 'day')
        .toISOString(),
    [period]
  )

  const {
    usage,
    loadingUsage: loading,
    validatingUsage: validating,
    refetchUsage: refetch
  } = useServicesModemUsage(modemId, from)

  const days = PERIOD_DAYS[period]
  const hasData = !!usage && usage.samples > 1

  return (
    <SectionCard
      title="Consumo de dados"
      actions={
        <div className="flex items-center gap-2">
          <PeriodToggleGroup<ModemConnectionPeriod>
            value={period}
            onChange={setPeriod}
            periods={PERIODS}
          />
          <RefreshButton onClick={refetch} loading={validating} desktopOnly />
        </div>
      }
    >
      <KpiItem
        label="Total no período"
        value={hasData ? formatBytes(usage.totalBytesWan) : '-'}
        tone="neutro"
        loading={loading}
        note={
          hasData && usage.resets
            ? `piso: ${usage.resets} ${usage.resets === 1 ? 'reinício' : 'reinícios'} no período`
            : undefined
        }
      />
      <KpiItem
        label="Download"
        value={hasData ? `↓ ${formatBytes(usage.rxBytesWan)}` : '-'}
        tone="neutro"
        loading={loading}
      />
      <KpiItem
        label="Upload"
        value={hasData ? `↑ ${formatBytes(usage.txBytesWan)}` : '-'}
        tone="neutro"
        loading={loading}
      />
      <KpiItem
        label="Média por dia"
        value={
          hasData && days > 1 ? formatBytes(usage.totalBytesWan / days) : '-'
        }
        tone="neutro"
        loading={loading}
      />

      <div className="col-span-full min-w-0">
        <ChartCard
          title="Acumulado"
          subtitle="Soma desde o início do período, pelos contadores do aparelho; as marcas são reinícios"
        >
          {loading ? (
            <SkeletonCard mode="chart" />
          ) : hasData ? (
            <UsageChart usage={usage} />
          ) : (
            <EmptyState message="Sem telemetria suficiente no período para calcular o consumo" />
          )}
        </ChartCard>
      </div>
    </SectionCard>
  )
}

export { UsageSection }
