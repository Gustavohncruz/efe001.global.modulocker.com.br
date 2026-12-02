import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconPlugConnected } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { usePalette } from '@/theme'
import { buildFaixas, type StateChange } from './state-faixas'

export type { StateChange }

interface StateTimelineProps {
  changes: StateChange[]
  label: string
  from?: string
  to?: string
  loading?: boolean
  emptyMessage?: string
}

const StateTimeline: FC<StateTimelineProps> = ({
  changes,
  label,
  from,
  to,
  loading,
  emptyMessage
}) => {
  const palette = usePalette()

  const ligado = palette.text.success ?? palette.decoration.main
  const desligado = palette.text.error ?? palette.decoration.main

  const faixas = useMemo(
    () =>
      from && to
        ? buildFaixas(changes, label, from, to, ligado, desligado)
        : [],
    [changes, label, from, to, ligado, desligado]
  )

  if (loading) return <SkeletonCard mode="chart" />

  if (!faixas.length) {
    return (
      <EmptyState
        message={emptyMessage ?? 'Sem mudança no período'}
        icon={<IconPlugConnected size={32} />}
      />
    )
  }

  const options: ApexOptions = {
    chart: {
      type: 'rangeBar',
      toolbar: { show: false },
      zoom: { enabled: false },
      background: 'transparent',
      animations: { enabled: false },
      fontFamily: 'inherit',
      foreColor: palette.text.primary
    },
    plotOptions: { bar: { horizontal: true, barHeight: '40%' } },
    dataLabels: { enabled: false },
    grid: {
      borderColor: palette.border.secondary,
      strokeDashArray: 4,
      yaxis: { lines: { show: false } }
    },
    xaxis: {
      type: 'datetime',
      labels: { datetimeUTC: false, format: 'dd/MM HH:mm' }
    },
    yaxis: { labels: { show: false } },
    tooltip: { theme: 'dark', x: { format: 'dd/MM/yyyy HH:mm' } },
    legend: { show: false }
  }

  return (
    <ReactApexChart
      type="rangeBar"
      height={120}
      options={options}
      series={[{ name: label, data: faixas }]}
    />
  )
}

export { StateTimeline }
