import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import {
  IconChartBar,
  IconClockHour4,
  IconHourglass,
  IconPercentage
} from '@tabler/icons-react'
import { EmptyState } from '@/components/common'
import { MetricTile } from '@/pages/condominiums/dashboard/components'
import type { ILegacyDashboardPickupTime } from '@/pages/legacy/types'
import { usePalette, useTheme } from '@/theme'

/**
 * @param minutes duração em minutos
 * @returns `45 min`, `2 h` ou `2 h 30 min`
 */
const formatMinutes = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${rest} min` : `${hours} h`
}

const formatOptional = (minutes: number | null | undefined, prefix = '') =>
  minutes == null ? '—' : `${prefix}${formatMinutes(Math.round(minutes))}`

/**
 * @param toMinutes fim da faixa; `null` na última, que é aberta
 */
const binLabel = (fromMinutes: number, toMinutes: number | null) =>
  toMinutes == null
    ? `${formatMinutes(fromMinutes)}+`
    : `${formatMinutes(fromMinutes)} – ${formatMinutes(toMinutes)}`

interface PickupTimeChartProps {
  pickupTime?: ILegacyDashboardPickupTime
}

const PickupTimeChart: FC<PickupTimeChartProps> = ({ pickupTime }) => {
  const { theme } = useTheme()
  const palette = usePalette()

  const bins = useMemo(() => pickupTime?.bins ?? [], [pickupTime])
  const hasData = !!pickupTime?.count

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'bar',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
        fontFamily: 'inherit',
        foreColor: palette.text.primary
      },
      colors: [palette.decoration.main],
      plotOptions: {
        bar: {
          columnWidth: '60%',
          borderRadius: 4,
          borderRadiusApplication: 'end'
        }
      },
      dataLabels: { enabled: false },
      grid: {
        borderColor: palette.border.secondary,
        strokeDashArray: 4,
        xaxis: { lines: { show: false } }
      },
      xaxis: {
        categories: bins.map((bin) => binLabel(bin.fromMinutes, bin.toMinutes)),
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: palette.text.opacity, fontSize: '11px' } }
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        labels: {
          style: { colors: palette.text.opacity },
          formatter: (value: number) => `${Math.round(value)}`
        }
      },
      tooltip: { theme: 'dark' },
      legend: { show: false }
    }),
    [palette, bins]
  )

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <IconChartBar size={22} style={{ color: theme.decoration.main }} />
          <span
            className="text-base font-semibold"
            style={{ color: theme.text.primary }}
          >
            Tempo até a retirada
          </span>
        </div>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {hasData
            ? `${pickupTime.count} retiradas no período, por faixa de tempo entre o depósito e a retirada`
            : 'Tempo entre o depósito e a retirada'}
        </span>
      </div>

      {hasData ? (
        <>
          <div className="flex flex-col gap-3 md:flex-row">
            <MetricTile
              title="Tempo médio"
              value={formatOptional(pickupTime.averageMinutes)}
              icon={<IconClockHour4 size={18} />}
              color={theme.decoration.main}
            />
            <MetricTile
              title="Metade das retiradas"
              value={formatOptional(pickupTime.medianMinutesUpTo, 'até ')}
              caption="Mediana"
              icon={<IconHourglass size={18} />}
              color={theme.text.success ?? theme.decoration.main}
            />
            <MetricTile
              title="90% das retiradas"
              value={formatOptional(pickupTime.p90MinutesUpTo, 'até ')}
              caption="Percentil 90"
              icon={<IconPercentage size={18} />}
              color={theme.text.warning ?? theme.decoration.main}
            />
          </div>
          <ReactApexChart
            type="bar"
            height={260}
            options={options}
            series={[{ name: 'Retiradas', data: bins.map((bin) => bin.total) }]}
          />
        </>
      ) : (
        <EmptyState
          icon={<IconChartBar size={40} />}
          message="Nenhuma retirada no período selecionado."
        />
      )}
    </div>
  )
}

export { PickupTimeChart }
