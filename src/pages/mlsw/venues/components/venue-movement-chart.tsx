import { type FC, useMemo, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import dayjs from 'dayjs'
import { IconChartBar } from '@tabler/icons-react'
import { EmptyState, Segmented, StatusBadge } from '@/components/common'
import { ChartCard } from '@/pages/dashboard/components'
import { usePalette } from '@/theme'
import type { IVenueSeriesPoint } from '../../types'
import {
  defaultGranularity,
  fillSeriesDays,
  formatVenueDate,
  groupSeries,
  type MovementGranularity
} from './helpers'

interface VenueMovementChartProps {
  points: IVenueSeriesPoint[]
}

const GRANULARITIES: { value: MovementGranularity; label: string }[] = [
  { value: 'day', label: 'Dia' },
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' }
]

const TITLES: Record<MovementGranularity, string> = {
  day: 'Reservas por dia',
  week: 'Reservas por semana',
  month: 'Reservas por mês'
}

const AVERAGE_LABELS: Record<MovementGranularity, string> = {
  day: 'média/dia',
  week: 'média/semana',
  month: 'média/mês'
}

/**
 * @param start primeiro dia do bucket, `YYYY-MM-DD`
 * @returns o rótulo do bucket no tooltip
 */
const bucketLabel = (start: string, granularity: MovementGranularity) => {
  const date = dayjs(start)

  if (granularity === 'month') return date.format('MM/YYYY')
  if (granularity === 'week') {
    return `Semana de ${date.format('DD/MM')} a ${date.add(6, 'day').format('DD/MM/YYYY')}`
  }

  return date.format('DD/MM/YYYY')
}

const VenueMovementChart: FC<VenueMovementChartProps> = ({ points }) => {
  const palette = usePalette()

  const days = useMemo(() => fillSeriesDays(points), [points])

  const [granularity, setGranularity] = useState<MovementGranularity>(() =>
    defaultGranularity(days.length)
  )

  const buckets = useMemo(
    () => groupSeries(days, granularity),
    [days, granularity]
  )

  const peak = useMemo(
    () =>
      buckets.reduce<(typeof buckets)[number] | null>(
        (top, bucket) => (!top || bucket.rents > top.rents ? bucket : top),
        null
      ),
    [buckets]
  )

  const average = buckets.length
    ? buckets.reduce((sum, bucket) => sum + bucket.rents, 0) / buckets.length
    : 0

  const subtitle = days.length
    ? `De ${formatVenueDate(days[0].day)} a ${formatVenueDate(
        days[days.length - 1].day
      )} · ${days.length} dia(s)`
    : undefined

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'bar',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
        animations: { enabled: false },
        fontFamily: 'inherit',
        foreColor: palette.text.primary
      },
      colors: [palette.decoration.main],
      plotOptions: {
        bar: {
          columnWidth: buckets.length > 60 ? '90%' : '60%',
          borderRadius: buckets.length > 60 ? 1 : 3
        }
      },
      dataLabels: { enabled: false },
      grid: {
        borderColor: palette.border.secondary,
        strokeDashArray: 4,
        xaxis: { lines: { show: false } }
      },
      xaxis: {
        type: 'datetime',
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
          datetimeUTC: false,
          style: { colors: palette.text.opacity, fontSize: '11px' },
          datetimeFormatter: {
            year: 'yyyy',
            month: "MMM 'yy",
            day: 'dd/MM'
          }
        }
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        labels: {
          style: { colors: palette.text.opacity },
          formatter: (value: number) => String(Math.round(value))
        }
      },
      annotations: {
        yaxis: average
          ? [
              {
                y: average,
                borderColor: palette.text.opacity,
                strokeDashArray: 4,
                label: {
                  text: `${AVERAGE_LABELS[granularity]} ${average.toLocaleString(
                    'pt-BR',
                    { maximumFractionDigits: 1 }
                  )}`,
                  position: 'left',
                  textAnchor: 'start',
                  borderWidth: 0,
                  style: {
                    background: 'transparent',
                    color: palette.text.opacity,
                    fontSize: '11px'
                  }
                }
              }
            ]
          : []
      },
      tooltip: {
        theme: 'dark',
        x: {
          formatter: (value: number) =>
            bucketLabel(dayjs(value).format('YYYY-MM-DD'), granularity)
        },
        y: { formatter: (value: number) => `${value} reserva(s)` }
      },
      legend: { show: false }
    }),
    [palette, buckets.length, average, granularity]
  )

  const series = useMemo(
    () => [
      {
        name: 'Reservas',
        data: buckets.map((bucket) => ({
          x: dayjs(bucket.start).valueOf(),
          y: bucket.rents
        }))
      }
    ],
    [buckets]
  )

  return (
    <ChartCard
      title={TITLES[granularity]}
      subtitle={subtitle}
      actions={
        days.length ? (
          <Segmented<MovementGranularity>
            value={granularity}
            onChange={setGranularity}
            options={GRANULARITIES}
          />
        ) : undefined
      }
    >
      {days.length ? (
        <div className="flex flex-col gap-2">
          {!!peak?.rents && (
            <div className="flex">
              <StatusBadge tone="primary">
                {`Pico: ${bucketLabel(peak.start, granularity)} — ${peak.rents} reserva(s)`}
              </StatusBadge>
            </div>
          )}

          <ReactApexChart
            type="bar"
            height={260}
            options={options}
            series={series}
          />
        </div>
      ) : (
        <EmptyState
          message="Nenhuma reserva registrada neste local."
          icon={<IconChartBar size={32} />}
        />
      )}
    </ChartCard>
  )
}

export { VenueMovementChart }
