import { useMemo, type FC } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { EmptyState } from '@/components/common'
import type { DelphiOverview } from '@/pages/environment/types'
import { chartSeriesColors, usePalette, withAlpha } from '@/theme'
import { daySeries, heatmapSeries } from '../helpers'

const SHADE_STEPS = 8
const MIN_OPACITY = 0.18
const EMPTY_MESSAGE = 'Nenhuma terminação inesperada em 7 dias.'

type Terminations = DelphiOverview['terminations']

interface TerminationsHeatmapProps {
  terminations: Terminations
}

const TerminationsHeatmap: FC<TerminationsHeatmapProps> = ({
  terminations
}) => {
  const palette = usePalette()
  const series = useMemo(
    () => heatmapSeries(terminations.byHour7d),
    [terminations.byHour7d]
  )
  const max = Math.max(0, ...terminations.byHour7d.flatMap((row) => row.hours))

  const options = useMemo<ApexOptions>(() => {
    const ranges = Array.from({ length: SHADE_STEPS }, (_, i) => ({
      from: (max * i) / SHADE_STEPS + (i === 0 ? 0.5 : 0),
      to: (max * (i + 1)) / SHADE_STEPS,
      color: withAlpha(
        palette.decoration.main,
        MIN_OPACITY + ((1 - MIN_OPACITY) * (i + 1)) / SHADE_STEPS
      )
    }))
    return {
      chart: {
        type: 'heatmap',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
        fontFamily: 'inherit',
        foreColor: palette.text.primary,
        animations: { enabled: false, dynamicAnimation: { enabled: false } }
      },
      plotOptions: {
        heatmap: {
          radius: 3,
          enableShades: false,
          colorScale: {
            ranges: [
              { from: 0, to: 0.4, color: palette.background.primary },
              ...ranges
            ]
          }
        }
      },
      stroke: { width: 3, colors: [palette.background.secondary] },
      dataLabels: {
        enabled: true,
        formatter: (value: number) => (value ? String(value) : ''),
        style: { fontSize: '10px', colors: [palette.text.primary] }
      },
      legend: { show: false },
      xaxis: {
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: palette.text.opacity, fontSize: '10px' } }
      },
      yaxis: { labels: { style: { colors: palette.text.opacity } } },
      tooltip: {
        theme: 'dark',
        y: { formatter: (value: number) => `${value} em 7 dias` }
      }
    }
  }, [palette, max])

  if (!series.length) return <EmptyState message={EMPTY_MESSAGE} />

  return (
    <ReactApexChart
      type="heatmap"
      height={Math.max(160, 44 * series.length + 40)}
      options={options}
      series={series}
    />
  )
}

interface TerminationsByDayProps {
  terminations: Terminations
  now: number
}

const TerminationsByDay: FC<TerminationsByDayProps> = ({
  terminations,
  now
}) => {
  const palette = usePalette()
  const { categories, series } = useMemo(
    () => daySeries(terminations.byDay7d, now),
    [terminations.byDay7d, now]
  )

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'bar',
        stacked: true,
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
        fontFamily: 'inherit',
        foreColor: palette.text.primary,
        animations: { enabled: false }
      },
      colors: chartSeriesColors(palette),
      plotOptions: { bar: { columnWidth: '55%', borderRadius: 3 } },
      dataLabels: { enabled: false },
      grid: { borderColor: palette.border.secondary, strokeDashArray: 4 },
      xaxis: {
        categories,
        labels: { style: { colors: palette.text.opacity, fontSize: '11px' } }
      },
      yaxis: {
        labels: { formatter: (value: number) => String(Math.round(value)) }
      },
      legend: {
        position: 'top',
        horizontalAlign: 'left',
        labels: { colors: palette.text.opacity }
      },
      tooltip: { theme: 'dark' }
    }),
    [palette, categories]
  )

  if (!series.length) return <EmptyState message={EMPTY_MESSAGE} />

  return (
    <ReactApexChart type="bar" height={240} options={options} series={series} />
  )
}

export { TerminationsByDay, TerminationsHeatmap }
