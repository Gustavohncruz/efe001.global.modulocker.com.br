import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconPlugConnectedX } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { usePalette } from '@/theme'
import type { DropBucket } from '@/pages/dashboard/types'

interface DropsChartProps {
  buckets: DropBucket[]
  loading?: boolean
}

const DropsChart: FC<DropsChartProps> = ({ buckets, loading }) => {
  const palette = usePalette()

  const data = useMemo(
    () =>
      buckets.map((bucket) => ({
        x: new Date(bucket.hora).getTime(),
        y: bucket.quedas
      })),
    [buckets]
  )

  if (loading) return <SkeletonCard mode="chart" />

  if (!data.length) {
    return (
      <EmptyState
        message="Nenhuma queda de conexão no período"
        icon={<IconPlugConnectedX size={32} />}
      />
    )
  }

  const options: ApexOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: false },
      zoom: { enabled: false },
      background: 'transparent',
      animations: { enabled: false },
      fontFamily: 'inherit',
      foreColor: palette.text.primary
    },
    colors: [palette.text.error],
    plotOptions: { bar: { columnWidth: '60%', borderRadius: 3 } },
    dataLabels: { enabled: false },
    grid: {
      borderColor: palette.border.secondary,
      strokeDashArray: 4,
      xaxis: { lines: { show: false } }
    },
    xaxis: {
      type: 'datetime',
      labels: { datetimeUTC: false, format: 'dd/MM HH:mm' }
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: { formatter: (value: number) => String(Math.round(value)) }
    },
    tooltip: { theme: 'dark', x: { format: 'dd/MM/yyyy HH:mm' } },
    legend: { show: false }
  }

  return (
    <ReactApexChart
      type="bar"
      height={240}
      options={options}
      series={[{ name: 'Quedas', data }]}
    />
  )
}

export { DropsChart }
