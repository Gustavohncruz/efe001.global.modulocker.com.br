import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconPackageExport } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { usePalette } from '@/theme'
import type { DeliveryInboxSummaryDay } from '@/pages/dashboard/types'

interface InboxFailuresChartProps {
  days: DeliveryInboxSummaryDay[]
  loading?: boolean
}

const InboxFailuresChart: FC<InboxFailuresChartProps> = ({ days, loading }) => {
  const palette = usePalette()

  const data = useMemo(
    () =>
      days.map((entry) => ({
        x: new Date(`${entry.day}T00:00:00`).getTime(),
        y: entry.attempts
      })),
    [days]
  )

  if (loading) return <SkeletonCard mode="chart" />

  if (!data.length) {
    return (
      <EmptyState
        message="Nenhuma tentativa de criação falhou no período"
        icon={<IconPackageExport size={32} />}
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
      labels: { datetimeUTC: false, format: 'dd/MM' }
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: { formatter: (value: number) => String(Math.round(value)) }
    },
    tooltip: { theme: 'dark', x: { format: 'dd/MM/yyyy' } },
    legend: { show: false }
  }

  return (
    <ReactApexChart
      type="bar"
      height={240}
      options={options}
      series={[{ name: 'Tentativas com falha', data }]}
    />
  )
}

export { InboxFailuresChart }
