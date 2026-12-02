import { type FC, useMemo, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconChartLine, IconTable } from '@tabler/icons-react'
import { Segmented, type SegOption } from '@/components/common'
import { useTheme, usePalette, useThemeMode } from '@/theme'
import type {
  IntegratorGranularity,
  IntegratorWindow
} from '@/pages/integrators/types'
import { numero } from '../helpers'
import { useServicesGetIntegratorTimeline } from '../services'

/**
 * Paleta das séries.
 *
 * Validada com o validador da skill dataviz nos dois modos, contra as
 * superfícies reais deste app (`#ffffff` no claro, `#222b36` no escuro): banda
 * de luminosidade, piso de croma, separação CVD entre pares adjacentes, piso de
 * visão normal e contraste ≥ 3:1. A ordem importa: verde e vermelho não são
 * adjacentes justamente porque é o par mais fraco em deuteranopia — entre eles
 * fica o violeta.
 */
const SERIES_LIGHT = {
  totalCallbacks: '#2a78d6',
  whatsappSent: '#a8620a',
  successCount: '#12996a',
  totalDeliveries: '#4a3aa7',
  failureCount: '#e34948'
}

const SERIES_DARK = {
  totalCallbacks: '#3987e5',
  whatsappSent: '#d18f2e',
  successCount: '#199e70',
  totalDeliveries: '#9085e9',
  failureCount: '#e66767'
}

type SeriesKey = keyof typeof SERIES_LIGHT

const SERIES_LABEL: Record<SeriesKey, string> = {
  totalCallbacks: 'Chamadas',
  whatsappSent: 'WhatsApp',
  successCount: 'Sucesso',
  totalDeliveries: 'Entregas',
  failureCount: 'Falhas'
}

/**
 * A ordem é fixa: cor segue a série, nunca a posição no resultado. O âmbar
 * entra entre azul e verde — é o único encaixe que não deixa dois pares fracos
 * em deuteranopia adjacentes (âmbar/vermelho e âmbar/verde no mesmo flanco).
 */
const SERIES_ORDER: SeriesKey[] = [
  'totalCallbacks',
  'whatsappSent',
  'successCount',
  'totalDeliveries',
  'failureCount'
]

const GRANULARIDADES = [
  { value: 'minute', label: 'min' },
  { value: 'hour', label: 'hora' },
  { value: 'day', label: 'dia' },
  { value: 'month', label: 'mês' }
] as SegOption<IntegratorGranularity>[]

interface TimelineChartProps {
  window: IntegratorWindow
}

/**
 * Série temporal de chamadas, sucesso, entregas e falhas.
 *
 * Um eixo só — as quatro séries são contagens na mesma unidade. Linhas finas,
 * grade recessiva, legenda sempre presente e visão de tabela como alternativa
 * ao gráfico (é também a saída acessível para quem não distingue as cores).
 */
const TimelineChart: FC<TimelineChartProps> = ({ window }) => {
  const { theme } = useTheme()
  const palette = usePalette()
  const mode = useThemeMode()

  const [granularity, setGranularity] = useState<IntegratorGranularity>('hour')
  const [tabela, setTabela] = useState(false)

  const { points, loadingTimeline } = useServicesGetIntegratorTimeline({
    window,
    granularity
  })

  const cores = mode === 'dark' ? SERIES_DARK : SERIES_LIGHT

  const series = useMemo(
    () =>
      SERIES_ORDER.map((key) => ({
        name: SERIES_LABEL[key],
        data: points.map((ponto) => ({
          x: new Date(ponto.timestamp).getTime(),
          y: Number(ponto[key] || 0)
        }))
      })),
    [points]
  )

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'line',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
        animations: { enabled: false },
        fontFamily: 'inherit'
      },
      colors: SERIES_ORDER.map((key) => cores[key]),
      // Linhas finas; o marcador só aparece no hover, com alvo generoso.
      stroke: { width: 2, curve: 'straight', lineCap: 'round' },
      markers: { size: 0, hover: { size: 5 } },
      dataLabels: { enabled: false },
      // Com quatro séries, identidade nunca pode depender só da cor.
      legend: {
        show: true,
        position: 'top',
        horizontalAlign: 'left',
        markers: { size: 6 },
        labels: { colors: palette.text.primary }
      },
      grid: { borderColor: palette.border.primary, strokeDashArray: 3 },
      xaxis: {
        type: 'datetime',
        crosshairs: { show: true },
        labels: {
          datetimeUTC: false,
          format:
            granularity === 'minute' || granularity === 'hour'
              ? 'HH:mm'
              : 'dd/MM',
          style: { colors: palette.text.opacity }
        },
        axisBorder: { color: palette.border.primary },
        axisTicks: { color: palette.border.primary }
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        labels: {
          formatter: (v: number) => numero(Math.round(v)),
          style: { colors: palette.text.opacity }
        }
      },
      tooltip: {
        shared: true,
        intersect: false,
        theme: mode,
        x: { format: 'dd/MM/yyyy HH:mm' }
      }
    }),
    [palette, cores, granularity, mode]
  )

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: theme.text.opacity }}
        >
          Série temporal
        </span>

        <div className="flex flex-row flex-wrap items-center gap-2">
          <Segmented
            value={granularity}
            options={GRANULARIDADES}
            onChange={setGranularity}
          />

          <button
            onClick={() => setTabela(!tabela)}
            className="inline-flex items-center gap-1 border-0 bg-transparent text-xs font-medium cursor-pointer"
            style={{ color: theme.text.secondary }}
          >
            {tabela ? <IconChartLine size={16} /> : <IconTable size={16} />}
            {tabela ? 'Gráfico' : 'Tabela'}
          </button>
        </div>
      </div>

      {loadingTimeline && (
        <div
          className="rounded-lg animate-pulse"
          style={{ height: 260, backgroundColor: theme.border.secondary }}
        />
      )}

      {!loadingTimeline && !points.length && (
        <span className="text-[13px]" style={{ color: theme.text.opacity }}>
          Sem dados nesta janela.
        </span>
      )}

      {!loadingTimeline && !!points.length && !tabela && (
        <ReactApexChart
          type="line"
          height={280}
          options={options}
          series={series}
        />
      )}

      {!loadingTimeline && !!points.length && tabela && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th
                  className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wide"
                  style={{
                    color: theme.text.opacity,
                    borderBottom: `1px solid ${theme.border.secondary}`
                  }}
                >
                  Quando
                </th>
                {SERIES_ORDER.map((key) => (
                  <th
                    key={key}
                    className="px-3 py-2 text-right text-xs font-bold uppercase tracking-wide whitespace-nowrap"
                    style={{
                      color: theme.text.opacity,
                      borderBottom: `1px solid ${theme.border.secondary}`
                    }}
                  >
                    {SERIES_LABEL[key]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {points.map((ponto) => (
                <tr key={ponto.timestamp}>
                  <td
                    className="px-3 py-2 text-xs whitespace-nowrap"
                    style={{
                      color: theme.text.primary,
                      borderBottom: `1px solid ${theme.border.secondary}`
                    }}
                  >
                    {new Date(ponto.timestamp).toLocaleString('pt-BR')}
                  </td>
                  {SERIES_ORDER.map((key) => (
                    <td
                      key={key}
                      className="px-3 py-2 text-right text-xs tabular-nums"
                      style={{
                        color: theme.text.primary,
                        borderBottom: `1px solid ${theme.border.secondary}`
                      }}
                    >
                      {numero(Number(ponto[key] || 0))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export { TimelineChart }
