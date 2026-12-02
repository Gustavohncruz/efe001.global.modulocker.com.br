import { type FC, useMemo } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { IconBattery1 } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { usePalette } from '@/theme'
import type { BatteryTestPoint } from '@/pages/dashboard/types'

interface BatteryChartProps {
  points: BatteryTestPoint[]
  loading?: boolean
}

const BatteryChart: FC<BatteryChartProps> = ({ points, loading }) => {
  const palette = usePalette()

  const minima = useMemo(
    () =>
      points
        .filter((point) => point.minBatteryMv !== null)
        .map((point) => ({
          x: new Date(point.at).getTime(),
          y: (point.minBatteryMv as number) / 1000,
          passed: point.passed
        })),
    [points]
  )

  const limite = useMemo(() => {
    const comLimite = points.filter((point) => point.minPassMv !== null)
    const ultimo = comLimite[comLimite.length - 1]
    return ultimo ? (ultimo.minPassMv as number) / 1000 : null
  }, [points])

  const escala = useMemo(() => {
    const valores = [
      ...minima.map((ponto) => ponto.y),
      ...(limite === null ? [] : [limite])
    ]
    if (!valores.length) return { min: 0, max: 15 }
    return {
      min: Math.max(0, Math.floor(Math.min(...valores) - 0.5)),
      max: Math.ceil(Math.max(...valores) + 0.5)
    }
  }, [minima, limite])

  if (loading) return <SkeletonCard mode="chart" />

  if (!minima.length) {
    return (
      <EmptyState
        message="Sem teste de bateria no período"
        icon={<IconBattery1 size={32} />}
      />
    )
  }

  const options: ApexOptions = {
    chart: {
      type: 'line',
      toolbar: { show: false },
      zoom: { enabled: false },
      background: 'transparent',
      animations: { enabled: false },
      fontFamily: 'inherit',
      foreColor: palette.text.primary
    },
    colors: [palette.decoration.main],
    stroke: { curve: 'straight', width: 2 },
    dataLabels: { enabled: false },
    markers: {
      size: 4,
      discrete: minima.flatMap((ponto, index) =>
        ponto.passed
          ? []
          : [
              {
                seriesIndex: 0,
                dataPointIndex: index,
                fillColor: palette.text.error ?? palette.decoration.main,
                strokeColor: palette.background.secondary,
                size: 6
              }
            ]
      )
    },
    annotations: {
      yaxis:
        limite === null
          ? []
          : [
              {
                y: limite,
                borderColor: palette.text.opacity,
                strokeDashArray: 4,
                label: {
                  text: `Mínimo para aprovar: ${limite.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} V`,
                  position: 'right',
                  textAnchor: 'end',
                  offsetY: 18,
                  borderWidth: 0,
                  style: {
                    background: 'transparent',
                    color: palette.text.opacity,
                    fontSize: '11px'
                  }
                }
              }
            ]
    },
    grid: {
      borderColor: palette.border.secondary,
      strokeDashArray: 4,
      xaxis: { lines: { show: false } }
    },
    xaxis: {
      type: 'datetime',
      labels: { datetimeUTC: false, format: 'dd/MM' }
    },
    yaxis: {
      min: escala.min,
      max: escala.max,
      tickAmount: 4,
      labels: {
        formatter: (value: number) =>
          `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} V`
      }
    },
    tooltip: { theme: 'dark', x: { format: 'dd/MM/yyyy HH:mm' } },
    legend: { show: false }
  }

  return (
    <ReactApexChart
      type="line"
      height={260}
      options={options}
      series={[
        {
          name: 'Tensão mínima sob carga',
          data: minima.map(({ x, y }) => ({ x, y }))
        }
      ]}
    />
  )
}

export { BatteryChart }
