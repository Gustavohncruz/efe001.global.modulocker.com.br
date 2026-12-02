import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconChartDonut } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { chartSeriesColors, usePalette } from '@/theme'

export interface DistributionSlice {
  label: string
  total: number
  onClick?: () => void
}

interface DistributionChartProps {
  slices: DistributionSlice[]
  loading?: boolean
  height?: number
}

const DistributionChart: FC<DistributionChartProps> = ({
  slices,
  loading,
  height = 260
}) => {
  const palette = usePalette()

  const ordenadas = useMemo(
    () =>
      [...slices]
        .filter((slice) => slice.total > 0)
        .sort((a, b) => b.total - a.total),
    [slices]
  )

  if (loading) return <SkeletonCard mode="chart" />

  if (!ordenadas.length) {
    return (
      <EmptyState message="Sem dados" icon={<IconChartDonut size={32} />} />
    )
  }

  const options: ApexOptions = {
    chart: {
      type: 'donut',
      background: 'transparent',
      animations: { enabled: false },
      fontFamily: 'inherit',
      foreColor: palette.text.primary,
      events: {
        dataPointSelection: (
          _event: unknown,
          _ctx: unknown,
          config?: { dataPointIndex: number }
        ) => {
          if (config) ordenadas[config.dataPointIndex]?.onClick?.()
        }
      }
    },
    labels: ordenadas.map((slice) => slice.label),
    colors: chartSeriesColors(palette),
    stroke: { width: 0 },
    dataLabels: { enabled: false },
    legend: {
      position: 'bottom',
      fontSize: '12px',
      markers: { size: 6 }
    },
    tooltip: { theme: 'dark' },
    plotOptions: {
      pie: {
        donut: {
          size: '62%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              color: palette.text.opacity,
              formatter: () =>
                ordenadas
                  .reduce((soma, slice) => soma + slice.total, 0)
                  .toLocaleString('pt-BR')
            }
          }
        }
      }
    }
  }

  return (
    <ReactApexChart
      type="donut"
      height={height}
      options={options}
      series={ordenadas.map((slice) => slice.total)}
    />
  )
}

export { DistributionChart }
