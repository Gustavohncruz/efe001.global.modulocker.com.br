import { type FC, useMemo, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import dayjs from 'dayjs'
import { ModalContainer } from '@/components/common'
import { useTheme, usePalette, withAlpha } from '@/theme'
import { MONO_FONT } from '../meta/view'
import { useGetPollingHistory } from '../services'
import type { ParkHealthDevice } from '../types'

const JANELAS = [
  { horas: 6, label: '6 h' },
  { horas: 24, label: '24 h' },
  { horas: 72, label: '3 d' },
  { horas: 168, label: '7 d' }
]

interface PollingLollipopProps {
  device?: ParkHealthDevice
  open: boolean
  onClose: () => void
}

/**
 * Histórico do polling de um device em gráfico de dispersão temporal.
 *
 * Cada ponto é uma chamada: verde quando respondeu, vermelho quando falhou. O
 * que interessa tanto quanto os pontos são as lacunas — trechos sem ponto
 * nenhum, onde o polling não obteve resposta nem registrou falha.
 */
const PollingLollipop: FC<PollingLollipopProps> = ({
  device,
  open,
  onClose
}) => {
  const { theme } = useTheme()
  const palette = usePalette()

  const [horas, setHoras] = useState(24)

  const { data, isLoading } = useGetPollingHistory(
    open ? device?.serialNumber : undefined,
    horas
  )

  const series = useMemo(() => {
    const ok: [number, number][] = []
    const falha: [number, number][] = []

    for (const a of data?.amostras ?? []) {
      const t = dayjs(a.at).valueOf()
      if (a.ok) ok.push([t, 1])
      else falha.push([t, Math.max(a.tentativas ?? 1, 1)])
    }

    return [
      { name: 'Respondeu', data: ok },
      { name: 'Falhou', data: falha }
    ]
  }, [data])

  const temPontos = series.some((s) => s.data.length)

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'scatter',
        toolbar: { show: false },
        zoom: { enabled: false },
        background: 'transparent',
        animations: { enabled: false },
        fontFamily: 'inherit'
      },
      colors: [palette.text.success, palette.text.error],
      markers: { size: 5 },
      legend: { labels: { colors: palette.text.primary } },
      grid: { borderColor: palette.border.primary, strokeDashArray: 3 },
      dataLabels: { enabled: false },
      xaxis: {
        type: 'datetime',
        labels: {
          datetimeUTC: false,
          format: horas <= 24 ? 'HH:mm' : 'dd/MM HH[h]',
          style: { colors: palette.text.opacity }
        },
        axisBorder: { color: palette.border.primary },
        axisTicks: { color: palette.border.primary }
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        labels: {
          formatter: (v: number) => `${Math.round(v)}`,
          style: { colors: palette.text.opacity }
        }
      },
      tooltip: {
        theme: 'dark',
        x: { format: 'dd/MM/yyyy HH:mm:ss' }
      }
    }),
    [palette, horas]
  )

  return (
    <ModalContainer
      open={open}
      onClose={onClose}
      size="2xl"
      title={`Polling · ${device?.description || device?.serialNumber || ''}`}
    >
      <div className="text-left">
        <span
          className="text-xs"
          style={{ fontFamily: MONO_FONT, color: theme.text.opacity }}
        >
          {device?.serialNumber}
        </span>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-3">
          <div
            className="inline-flex gap-0.5 p-1 rounded-[10px] self-start"
            style={{ backgroundColor: withAlpha(theme.text.primary, 0.06) }}
          >
            {JANELAS.map((j) => {
              const active = j.horas === horas
              return (
                <button
                  key={j.horas}
                  onClick={() => setHoras(j.horas)}
                  className="px-3 py-1 rounded-lg text-xs font-medium cursor-pointer border-0"
                  style={{
                    backgroundColor: active
                      ? theme.background.secondary
                      : 'transparent',
                    color: active ? theme.text.primary : theme.text.opacity
                  }}
                >
                  {j.label}
                </button>
              )
            })}
          </div>

          {data && (
            <span className="text-xs font-medium" style={{ color: theme.text.opacity }}>
              {data.total} chamadas ·{' '}
              <span style={{ color: data.falhas ? theme.text.error : 'inherit' }}>
                {data.falhas} falhas
              </span>
            </span>
          )}
        </div>

        <div className="mt-4" style={{ height: 280 }}>
          {isLoading ? (
            <div
              className="w-full h-full rounded animate-pulse"
              style={{ backgroundColor: theme.background.primary }}
            />
          ) : temPontos ? (
            <ReactApexChart
              type="scatter"
              height={280}
              options={options}
              series={series}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-[13px]" style={{ color: theme.text.opacity }}>
                Nenhuma chamada registrada nesta janela.
              </span>
            </div>
          )}
        </div>

        {data && horas >= data.limiteHoras && (
          <div
            className="mt-4 rounded-[10px] border px-3 py-2 text-xs"
            style={{
              borderColor: theme.border.secondary,
              color: theme.text.opacity
            }}
          >
            O histórico de status é retido por {data.limiteHoras / 24} dias —
            períodos maiores apareceriam como lacuna da tabela, não do
            dispositivo.
          </div>
        )}
      </div>
    </ModalContainer>
  )
}

export { PollingLollipop }
