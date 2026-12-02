import { type FC, useMemo, useRef, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconCalendarStats } from '@tabler/icons-react'
import { EmptyState, Segmented, type SegOption } from '@/components/common'
import type { ILegacyDashboardHeatmap } from '@/pages/legacy/types'
import { usePalette, useTheme, withAlpha } from '@/theme'

type HeatmapMetric = 'deliveries' | 'pickups'

const METRICS: SegOption<HeatmapMetric>[] = [
  { value: 'deliveries', label: 'Entregas' },
  { value: 'pickups', label: 'Retiradas' }
]

const SHADE_STEPS = 10
const MIN_OPACITY = 0.15
const CELL_GAP = 4

interface CellBox {
  top: number
  left: number
  width: number
  height: number
}

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1)

interface HeatmapChartProps {
  heatmap?: ILegacyDashboardHeatmap
}

const HeatmapChart: FC<HeatmapChartProps> = ({ heatmap }) => {
  const { theme } = useTheme()
  const palette = usePalette()
  const [metric, setMetric] = useState<HeatmapMetric>('deliveries')
  const [hoveredCell, setHoveredCell] = useState<CellBox | null>(null)
  const chartRef = useRef<HTMLDivElement>(null)

  const cells = useMemo(() => heatmap?.cells ?? [], [heatmap])
  const hasData = cells.some((cell) => cell.deliveries || cell.pickups)

  const series = useMemo(() => {
    const weekdays = [...new Set(cells.map((cell) => cell.weekday))]
    return weekdays
      .map((weekday) => ({
        name: capitalize(weekday),
        data: cells
          .filter((cell) => cell.weekday === weekday)
          .sort((a, b) => a.hour - b.hour)
          .map((cell) => ({ x: `${cell.hour}h`, y: cell[metric] }))
      }))
      .reverse()
  }, [cells, metric])

  const colorRanges = useMemo(() => {
    const max = Math.max(0, ...cells.map((cell) => cell[metric]))
    const steps = Array.from({ length: SHADE_STEPS }, (_, index) => ({
      from: (max * index) / SHADE_STEPS,
      to: (max * (index + 1)) / SHADE_STEPS,
      color: withAlpha(
        palette.decoration.main,
        MIN_OPACITY + ((1 - MIN_OPACITY) * (index + 1)) / SHADE_STEPS
      )
    }))
    return [...steps, { from: 0, to: 0, color: palette.background.primary }]
  }, [cells, metric, palette])

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'heatmap',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
        fontFamily: 'inherit',
        animations: { dynamicAnimation: { enabled: false } },
        foreColor: palette.text.primary,
        events: {
          dataPointMouseEnter: (event: MouseEvent) => {
            const cell = (event.target as Element | null)?.closest(
              '.apexcharts-heatmap-rect'
            )
            const container = chartRef.current
            if (!cell || !container) return
            const cellRect = cell.getBoundingClientRect()
            const containerRect = container.getBoundingClientRect()
            setHoveredCell({
              top: cellRect.top - containerRect.top + CELL_GAP / 2,
              left: cellRect.left - containerRect.left + CELL_GAP / 2,
              width: cellRect.width - CELL_GAP,
              height: cellRect.height - CELL_GAP
            })
          },
          dataPointMouseLeave: () => setHoveredCell(null)
        }
      },
      colors: [palette.decoration.main],
      plotOptions: {
        heatmap: {
          radius: 3,
          enableShades: false,
          colorScale: { ranges: colorRanges }
        }
      },
      stroke: { width: CELL_GAP, colors: [palette.background.secondary] },
      states: {
        hover: { filter: { type: 'none' } },
        active: { filter: { type: 'none' } }
      },
      dataLabels: { enabled: false },
      legend: { show: false },
      xaxis: {
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: palette.text.opacity, fontSize: '11px' } }
      },
      yaxis: {
        labels: { style: { colors: palette.text.opacity } }
      },
      tooltip: { theme: 'dark' }
    }),
    [palette, colorRanges]
  )

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <IconCalendarStats
              size={22}
              style={{ color: theme.decoration.main }}
            />
            <span
              className="text-base font-semibold"
              style={{ color: theme.text.primary }}
            >
              Movimento por dia e hora
            </span>
          </div>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Quanto mais intensa a cor, mais movimento no período
          </span>
        </div>
        {hasData && (
          <Segmented value={metric} options={METRICS} onChange={setMetric} />
        )}
      </div>

      {hasData ? (
        <div
          ref={chartRef}
          className="relative"
          onMouseLeave={() => setHoveredCell(null)}
        >
          <ReactApexChart
            type="heatmap"
            height={260}
            options={options}
            series={series}
          />
          {hoveredCell && (
            <div
              className="pointer-events-none absolute rounded-[3px] border-2"
              style={{ ...hoveredCell, borderColor: theme.text.secondary }}
            />
          )}
        </div>
      ) : (
        <EmptyState
          icon={<IconCalendarStats size={40} />}
          message="Sem movimento no período selecionado."
        />
      )}
    </div>
  )
}

export { HeatmapChart }
