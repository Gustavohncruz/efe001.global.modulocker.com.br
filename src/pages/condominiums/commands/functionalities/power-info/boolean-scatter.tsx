import { useMemo, useState, type FC } from 'react'
import dayjs from 'dayjs'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { usePalette, useTheme } from '@/theme'

interface BooleanSeries {
  key: string
  label: string
}

const BOOLEAN_SERIES: BooleanSeries[] = [
  { key: 'acConnected', label: 'AC Conectado' },
  { key: 'acLineDetected', label: 'Linha AC Detectada' },
  { key: 'batteryConnected', label: 'Bateria Conectada' },
  { key: 'pgBatt', label: 'Power Good Bateria' },
  { key: 'pgBcv15v', label: 'Power Good 15V' },
  { key: 'usbPwrFault', label: 'Falha de Energia USB' }
]

interface BooleanScatterProps {
  records: { timestamp: string; [key: string]: unknown }[]
}

const BooleanScatter: FC<BooleanScatterProps> = ({ records }) => {
  const { theme } = useTheme()
  // ApexCharts calcula gradientes e sombreamentos em runtime, então precisa de
  // valores de cor reais — `theme` só entrega referências a CSS custom properties.
  const palette = usePalette()
  const [activeKey, setActiveKey] = useState(BOOLEAN_SERIES[0].key)

  const sorted = useMemo(
    () =>
      [...records].sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      ),
    [records]
  )

  const categories = useMemo(
    () => sorted.map((entry) => dayjs(entry.timestamp).format('DD/MM HH:mm')),
    [sorted]
  )

  const series = useMemo(
    () => [
      {
        name: BOOLEAN_SERIES.find((s) => s.key === activeKey)?.label ?? '',
        data: sorted.map((entry) => (entry[activeKey] ? 1 : 0))
      }
    ],
    [sorted, activeKey]
  )

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'scatter',
        toolbar: { show: false },
        background: 'transparent'
      },
      colors: [palette.decoration.main],
      grid: { borderColor: palette.border.primary, strokeDashArray: 3 },
      xaxis: {
        categories,
        labels: {
          rotate: -35,
          style: { fontSize: '9px', colors: palette.text.opacity }
        }
      },
      yaxis: {
        min: -0.4,
        max: 1.4,
        tickAmount: 2,
        labels: {
          formatter: (value) => (value >= 0.5 ? 'true' : 'false'),
          style: { colors: palette.text.opacity }
        }
      },
      tooltip: {
        theme: 'dark',
        y: { formatter: (value) => (value ? 'true' : 'false') }
      }
    }),
    [categories, palette]
  )

  return (
    <div
      className="rounded-xl border p-3 text-left"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.primary
      }}
    >
      <div
        className="mb-2 text-sm font-semibold"
        style={{ color: theme.text.secondary }}
      >
        ESTADOS
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {BOOLEAN_SERIES.map(({ key, label }) => {
          const selected = key === activeKey
          return (
            <div
              key={key}
              onClick={() => setActiveKey(key)}
              className="cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold select-none"
              style={{
                borderColor: selected
                  ? theme.decoration.main
                  : theme.border.secondary,
                color: selected ? '#fff' : theme.text.secondary,
                backgroundColor: selected
                  ? theme.decoration.main
                  : 'transparent'
              }}
            >
              {label}
            </div>
          )
        })}
      </div>

      <ReactApexChart
        options={options}
        series={series}
        type="scatter"
        height={240}
      />
    </div>
  )
}

export { BooleanScatter }
