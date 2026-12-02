import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconChartLine } from '@tabler/icons-react'
import { EmptyState } from '@/components/common'
import { usePalette, useTheme } from '@/theme'

/** "2024-06-11" → "11/06". */
const formatDateLabel = (value: string): string => {
  const match = /^(\d{4})[/-](\d{2})[/-](\d{2})/.exec(value)
  if (!match) return value
  const [, , month, day] = match
  return `${day}/${month}`
}

interface MovementSeries {
  name: string
  data: number[]
}

interface MovementChartProps {
  labels?: string[]
  series: MovementSeries[]
}

/** Gráfico de linha com a movimentação de encomendas ao longo do período. */
const EMPTY_LABELS: string[] = []

const MovementChart: FC<MovementChartProps> = ({
  labels = EMPTY_LABELS,
  series
}) => {
  const { theme } = useTheme()
  // ApexCharts calcula gradientes e sombreamentos em runtime, então precisa de
  // valores de cor reais — `theme` só entrega referências a CSS custom properties.
  const palette = usePalette()

  const hasData = labels.length > 0

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'line',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
        foreColor: palette.text.primary
      },
      colors: [
        palette.decoration.main,
        palette.text.success ?? '#27CE88',
        '#3B82F6',
        palette.text.error ?? '#FB2C36',
        palette.text.warning ?? '#FFC107'
      ],
      stroke: { curve: 'smooth', width: 2 },
      dataLabels: { enabled: false },
      markers: { size: 3, hover: { size: 5 } },
      grid: {
        borderColor: palette.border.secondary,
        strokeDashArray: 4,
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
        padding: { left: 20, right: 12 }
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        labels: { colors: palette.text.primary },
        markers: { strokeWidth: 0 }
      },
      xaxis: {
        categories: labels.map(formatDateLabel),
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: palette.text.opacity, fontSize: '11px' } }
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        labels: {
          style: { colors: palette.text.opacity },
          formatter: (val: number) => `${Math.round(val)}`
        }
      },
      tooltip: { theme: 'dark' }
    }),
    [palette, labels]
  )

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-center gap-2">
        <IconChartLine size={22} style={{ color: theme.decoration.main }} />
        <span
          className="text-base font-semibold"
          style={{ color: theme.text.primary }}
        >
          Movimentação no período
        </span>
      </div>

      {hasData ? (
        <ReactApexChart
          type="line"
          height={300}
          series={series}
          options={options}
        />
      ) : (
        <EmptyState
          icon={<IconChartLine size={40} />}
          message="Sem série temporal para o período selecionado."
        />
      )}
    </div>
  )
}

export { MovementChart }
export type { MovementSeries }
