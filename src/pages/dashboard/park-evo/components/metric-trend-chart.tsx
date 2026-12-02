import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconChartLine } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { usePalette } from '@/theme'
import type { ParkMetricPoint } from '@/pages/dashboard/types'

export type TrendMetric =
  | 'encomendas'
  | 'violados'
  | 'abertos'
  | 'offline'
  | 'tensao'

interface MetricTrendChartProps {
  points: ParkMetricPoint[]
  metric: TrendMetric
  loading?: boolean
}

const SERIES: Record<
  TrendMetric,
  { nome: string; valor: (point: ParkMetricPoint) => number | null }
> = {
  encomendas: { nome: 'Encomendas ativas', valor: (p) => p.boxesInUse },
  violados: { nome: 'Boxes violados', valor: (p) => p.boxesTampered },
  abertos: { nome: 'Portas abertas', valor: (p) => p.boxesDoorOpen },
  offline: { nome: 'Boxes sem resposta', valor: (p) => p.boxesOffline },
  tensao: { nome: 'Tensão da bateria (V)', valor: (p) => p.batteryVolts }
}

const MetricTrendChart: FC<MetricTrendChartProps> = ({
  points,
  metric,
  loading
}) => {
  const palette = usePalette()

  const data = useMemo(
    () =>
      points
        .map((point) => ({
          x: new Date(point.fetchedAt).getTime(),
          y: SERIES[metric].valor(point)
        }))
        .filter((entry) => entry.y !== null),
    [points, metric]
  )

  if (loading) return <SkeletonCard mode="chart" />

  if (!data.length) {
    return (
      <EmptyState
        message="Sem leituras no período"
        icon={<IconChartLine size={32} />}
      />
    )
  }

  const options: ApexOptions = {
    chart: {
      type: 'line',
      toolbar: { show: false },
      zoom: { enabled: false },
      background: 'transparent',
      animations: { enabled: false },
      fontFamily: 'inherit',
      foreColor: palette.text.primary
    },
    colors: [palette.decoration.main],
    stroke: { curve: 'stepline', width: 2 },
    dataLabels: { enabled: false },
    markers: { size: 0, hover: { size: 4 } },
    grid: {
      borderColor: palette.border.secondary,
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } }
    },
    xaxis: {
      type: 'datetime',
      labels: { datetimeUTC: false, format: 'dd/MM HH:mm' }
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: {
        formatter: (value: number) =>
          metric === 'tensao'
            ? value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
            : String(Math.round(value))
      }
    },
    tooltip: {
      theme: 'dark',
      x: { format: 'dd/MM/yyyy HH:mm' }
    },
    legend: { show: false }
  }

  return (
    <ReactApexChart
      type="line"
      height={280}
      options={options}
      series={[{ name: SERIES[metric].nome, data }]}
    />
  )
}

export { MetricTrendChart }
