import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconAntenna } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { usePalette } from '@/theme'
import type { SimConsumptionPoint } from '@/pages/dashboard/types'

interface SimConsumptionChartProps {
  points: SimConsumptionPoint[]
  loading?: boolean
}

const SimConsumptionChart: FC<SimConsumptionChartProps> = ({
  points,
  loading
}) => {
  const palette = usePalette()

  const data = useMemo(
    () =>
      points
        .filter((point) => point.consumoMb !== null)
        .map((point) => ({
          x: new Date(point.fetchedAt).getTime(),
          y: point.consumoMb as number
        })),
    [points]
  )

  if (loading) return <SkeletonCard mode="chart" />

  if (!data.length) {
    return (
      <EmptyState
        message="Sem consumo do chip no período"
        icon={<IconAntenna size={32} />}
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
    colors: [palette.text.primary],
    stroke: { curve: 'straight', width: 2 },
    dataLabels: { enabled: false },
    markers: { size: 0, hover: { size: 4 } },
    grid: {
      borderColor: palette.border.secondary,
      strokeDashArray: 4,
      xaxis: { lines: { show: false } }
    },
    xaxis: {
      type: 'datetime',
      labels: { datetimeUTC: false, format: 'dd/MM' }
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      tickAmount: 3,
      labels: {
        formatter: (value: number) =>
          `${Math.round(value).toLocaleString('pt-BR')} MB`
      }
    },
    tooltip: { theme: 'dark', x: { format: 'dd/MM/yyyy HH:mm' } },
    legend: { show: false }
  }

  return (
    <ReactApexChart
      type="line"
      height={150}
      options={options}
      series={[{ name: 'Consumo no ciclo', data }]}
    />
  )
}

export { SimConsumptionChart }
