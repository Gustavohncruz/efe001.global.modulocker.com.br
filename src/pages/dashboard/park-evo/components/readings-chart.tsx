import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconChartDots } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { usePalette } from '@/theme'
import type { ParkMetricPoint } from '@/pages/dashboard/types'

interface ReadingsChartProps {
  points: ParkMetricPoint[]
  loading?: boolean
}

const ReadingsChart: FC<ReadingsChartProps> = ({ points, loading }) => {
  const palette = usePalette()

  const { ok, falha } = useMemo(() => {
    const ok: { x: number; y: number }[] = []
    const falha: { x: number; y: number }[] = []

    points.forEach((point) => {
      const entrada = {
        x: new Date(point.fetchedAt).getTime(),
        y: point.responded ? 1 : 0
      }
      if (point.responded) ok.push(entrada)
      else falha.push(entrada)
    })

    return { ok, falha }
  }, [points])

  if (loading) return <SkeletonCard mode="chart" />

  if (!points.length) {
    return (
      <EmptyState
        message="Nenhuma leitura no período"
        icon={<IconChartDots size={32} />}
      />
    )
  }

  const options: ApexOptions = {
    chart: {
      type: 'scatter',
      toolbar: { show: false },
      zoom: { enabled: false },
      background: 'transparent',
      animations: { enabled: false },
      fontFamily: 'inherit',
      foreColor: palette.text.primary
    },
    colors: [palette.text.success, palette.text.error],
    markers: { size: 5 },
    grid: {
      borderColor: palette.border.secondary,
      strokeDashArray: 4,
      yaxis: { lines: { show: false } }
    },
    xaxis: {
      type: 'datetime',
      labels: { datetimeUTC: false, format: 'dd/MM HH:mm' }
    },
    yaxis: {
      min: -0.5,
      max: 1.5,
      tickAmount: 1,
      labels: {
        formatter: (value: number) => (value >= 0.5 ? 'Respondeu' : 'Falhou')
      }
    },
    tooltip: {
      theme: 'dark',
      x: { format: 'dd/MM/yyyy HH:mm' },
      y: { formatter: () => '' }
    },
    legend: { position: 'top', horizontalAlign: 'right' }
  }

  return (
    <ReactApexChart
      type="scatter"
      height={200}
      options={options}
      series={[
        { name: 'Respondeu', data: ok },
        { name: 'Falhou', data: falha }
      ]}
    />
  )
}

export { ReadingsChart }
