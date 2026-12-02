import { useMemo, type FC } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconChartLine } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { ChartCard } from '@/pages/dashboard/components'
import type { DelphiSeries, DelphiSeriesPoint } from '@/pages/environment/types'
import { chartSeriesColors, usePalette, type Theme } from '@/theme'
import { ORIGIN_LABELS } from '../helpers'

interface MetricDef {
  key: keyof Pick<
    DelphiSeriesPoint,
    'privateMb' | 'threads' | 'handles' | 'cpuPct' | 'httpMs'
  >
  title: string
  subtitle: string
  unit: string
  limit?: (series: DelphiSeries) => number | undefined
}

const METRICS: MetricDef[] = [
  {
    key: 'privateMb',
    title: 'Memória privada',
    subtitle: 'Tracejado: limite do W_Service_Monitor',
    unit: 'MB',
    limit: (s) => s.limit?.memoryMb
  },
  {
    key: 'threads',
    title: 'Threads',
    subtitle:
      'Fixas, ativas e paradas · tracejado: limite do W_Service_Monitor',
    unit: '',
    limit: (s) => s.limit?.threads
  },
  { key: 'handles', title: 'Handles', subtitle: 'Por minuto', unit: '' },
  { key: 'cpuPct', title: 'CPU', subtitle: 'Por minuto', unit: '%' },
  {
    key: 'httpMs',
    title: 'Resposta HTTP',
    subtitle: 'Porta mais lenta do serviço',
    unit: 'ms'
  }
]

const THREAD_PARTS: {
  name: string
  field: 'threadsFixed' | 'threadsActive' | 'threadsStuck' | null
}[] = [
  { name: 'Fixas', field: 'threadsFixed' },
  { name: 'Ativas', field: 'threadsActive' },
  { name: 'Paradas', field: 'threadsStuck' },
  { name: 'Total (sem divisão)', field: null }
]

const originColor = (palette: Theme, origin: string) =>
  origin === 'monitor'
    ? palette.text.warning
    : origin === 'failure'
      ? palette.text.error
      : origin === 'manual'
        ? palette.decoration.main
        : chartSeriesColors(palette)[7]

interface ServiceChartsProps {
  series?: DelphiSeries
  loading: boolean
}

const ServiceCharts: FC<ServiceChartsProps> = ({ series, loading }) => {
  const palette = usePalette()

  const markers = useMemo(
    () =>
      series
        ? [
            ...series.terminations.map((t) => ({
              x: Date.parse(t.occurredAt),
              color: originColor(palette, t.origin),
              text: ORIGIN_LABELS[t.origin]
            })),
            ...series.restarts.map((r) => ({
              x: Date.parse(r.createdAt),
              color: palette.decoration.main,
              text: 'Pedido'
            }))
          ]
        : [],
    [series, palette]
  )

  if (loading && !series)
    return (
      <div className="col-span-full">
        <SkeletonCard mode="chart" />
      </div>
    )
  if (!series?.points.length)
    return (
      <div className="col-span-full">
        <EmptyState
          message="Sem leituras deste serviço na janela."
          icon={<IconChartLine size={32} />}
        />
      </div>
    )

  const metrics = METRICS.filter((m) =>
    series.points.some((p) => p[m.key] != null)
  )

  return (
    <>
      {metrics.map((metric) => {
        const data = series.points.map((p) => ({
          x: Date.parse(p.at),
          y: p[metric.key]
        }))
        const split =
          metric.key === 'threads' &&
          series.points.some((p) => p.threadsFixed != null)
        const chartSeries = split
          ? THREAD_PARTS.map(({ name, field }) => ({
              name,
              data: series.points.map((p) => ({
                x: Date.parse(p.at),
                y: field ? p[field] : p.threadsFixed == null ? p.threads : null
              }))
            }))
          : [{ name: metric.title, data }]
        const colors = chartSeriesColors(palette)
        const limit = metric.limit?.(series)
        const options: ApexOptions = {
          chart: {
            type: 'area',
            toolbar: { show: false },
            zoom: { enabled: false },
            background: 'transparent',
            animations: { enabled: false },
            stacked: split,
            fontFamily: 'inherit',
            foreColor: palette.text.primary
          },
          colors: split
            ? [colors[7], colors[0], palette.text.error, colors[1]]
            : [palette.decoration.main],
          stroke: { curve: 'straight', width: 2 },
          fill: { type: 'solid', opacity: 0.12 },
          dataLabels: { enabled: false },
          markers: { size: 0, hover: { size: 4 } },
          grid: { borderColor: palette.border.secondary, strokeDashArray: 4 },
          xaxis: {
            type: 'datetime',
            labels: {
              datetimeUTC: false,
              format: series.window === '7d' ? 'dd/MM' : 'HH:mm'
            }
          },
          yaxis: {
            min: 0,
            max: limit
              ? Math.max(limit * 1.05, ...data.map((d) => d.y ?? 0))
              : undefined,
            forceNiceScale: true,
            labels: {
              formatter: (value: number) =>
                `${Math.round(value).toLocaleString('pt-BR')}${metric.unit ? ` ${metric.unit}` : ''}`
            }
          },
          annotations: {
            yaxis: limit
              ? [
                  {
                    y: limit,
                    borderColor: palette.text.error,
                    strokeDashArray: 6,
                    label: {
                      text: `limite do monitor ${limit}`,
                      borderColor: 'transparent',
                      style: {
                        background: 'transparent',
                        color: palette.text.error
                      }
                    }
                  }
                ]
              : [],
            xaxis: markers.map((m) => ({
              x: m.x,
              borderColor: m.color,
              strokeDashArray: 0,
              label: {
                text: m.text,
                borderColor: 'transparent',
                orientation: 'horizontal',
                style: {
                  background: 'transparent',
                  color: m.color,
                  fontSize: '10px'
                }
              }
            }))
          },
          tooltip: { theme: 'dark', x: { format: 'dd/MM HH:mm' } },
          legend: { show: split, position: 'bottom' }
        }
        return (
          <ChartCard
            key={metric.key}
            title={metric.title}
            subtitle={metric.subtitle}
          >
            <ReactApexChart
              type="area"
              height={200}
              options={options}
              series={chartSeries}
            />
          </ChartCard>
        )
      })}
    </>
  )
}

export { ServiceCharts }
