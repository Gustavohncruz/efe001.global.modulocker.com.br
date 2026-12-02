import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconTimeline } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { usePalette, useTheme } from '@/theme'
import { buildFaixas, type StateChange } from './state-faixas'

export interface TimelineLane {
  label: string
  changes: StateChange[]
  ligado: string
  desligado: string
  atual?: boolean | null
}

interface DeviceTimelineProps {
  lanes: TimelineLane[]
  from: string
  to: string
  loading?: boolean
}

interface Faixa {
  x: string
  y: [number, number]
  fillColor: string
  estado: string
}

const formatDuracao = (ms: number) => {
  const minutos = Math.round(ms / 60_000)
  if (minutos < 60) return `${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 48) return `${horas} h ${minutos % 60} min`
  return `${Math.floor(horas / 24)} d ${horas % 24} h`
}

const formatInstante = (ms: number) =>
  new Date(ms).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })

/**
 * @param lane faixa com as transições da janela
 * @returns os períodos da faixa; sem transição, um período único no estado atual
 */
const faixasDaLane = (
  lane: TimelineLane,
  from: string,
  to: string,
  cores: { on: string; off: string }
): Faixa[] => {
  const nomear = (cor: string) =>
    cor === cores.on ? lane.ligado : lane.desligado

  if (!lane.changes.length) {
    if (lane.atual === null || lane.atual === undefined) return []
    const cor = lane.atual ? cores.on : cores.off
    return [
      {
        x: lane.label,
        y: [new Date(from).getTime(), new Date(to).getTime()],
        fillColor: cor,
        estado: nomear(cor)
      }
    ]
  }

  return buildFaixas(
    lane.changes,
    lane.label,
    from,
    to,
    cores.on,
    cores.off
  ).map((faixa) => ({ ...faixa, estado: nomear(faixa.fillColor) }))
}

const DeviceTimeline: FC<DeviceTimelineProps> = ({
  lanes,
  from,
  to,
  loading
}) => {
  const palette = usePalette()
  const { theme } = useTheme()

  const on = palette.text.success ?? palette.decoration.main
  const off = palette.text.error ?? palette.decoration.main

  const faixas = useMemo(
    () => lanes.flatMap((lane) => faixasDaLane(lane, from, to, { on, off })),
    [lanes, from, to, on, off]
  )

  if (loading) return <SkeletonCard mode="chart" />

  if (!faixas.length) {
    return (
      <EmptyState
        message="Sem estado registrado no período"
        icon={<IconTimeline size={32} />}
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
    plotOptions: {
      bar: { horizontal: true, barHeight: '62%', rangeBarGroupRows: true }
    },
    stroke: { width: 1, colors: [palette.background.secondary] },
    dataLabels: { enabled: false },
    grid: {
      borderColor: palette.border.secondary,
      strokeDashArray: 4,
      yaxis: { lines: { show: false } },
      xaxis: { lines: { show: true } }
    },
    xaxis: {
      type: 'datetime',
      min: new Date(from).getTime(),
      max: new Date(to).getTime(),
      labels: { datetimeUTC: false, format: 'dd/MM HH:mm' }
    },
    yaxis: {
      labels: {
        style: { fontSize: '12px', fontWeight: 600 },
        minWidth: 72,
        maxWidth: 120
      }
    },
    tooltip: {
      custom: ({ seriesIndex, dataPointIndex, w }) => {
        const faixa = w.config.series[seriesIndex].data[dataPointIndex] as Faixa
        const [inicio, fim] = faixa.y
        return `<div style="padding:8px 10px;font-size:12px;line-height:1.5">
          <div style="font-weight:600">${faixa.x}: ${faixa.estado}</div>
          <div>${formatInstante(inicio)} até ${formatInstante(fim)}</div>
          <div>${formatDuracao(fim - inicio)}</div>
        </div>`
      },
      theme: 'dark'
    },
    legend: { show: false }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="overflow-x-auto">
        <div style={{ minWidth: 560 }}>
          <ReactApexChart
            type="rangeBar"
            height={64 + lanes.length * 40}
            options={options}
            series={[{ name: 'Estado', data: faixas }]}
          />
        </div>
      </div>
      <div
        className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
        style={{ color: theme.text.opacity }}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: on }}
          />
          Conectado, com sinal ou respondendo
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: off }}
          />
          Fora, calado ou falhou
        </span>
      </div>
    </div>
  )
}

export { DeviceTimeline }
