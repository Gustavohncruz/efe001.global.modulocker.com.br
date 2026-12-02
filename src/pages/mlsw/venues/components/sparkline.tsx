import { useMemo } from 'react'
import { useTheme } from '@/theme'
import type { IVenueSeriesPoint } from '../../types'
import { fillSeriesDays } from './helpers'

interface SparklineProps {
  points: IVenueSeriesPoint[]
  height?: number
}

/**
 * A forma do movimento em um relance — um pico no sábado, uma cauda morta na
 * segunda. É SVG desenhado à mão, sem biblioteca de gráfico: são trinta barras
 * num card de listagem, e carregar um motor de gráficos para isso custaria mais
 * que a tela inteira.
 *
 * Dia sem reserva não vem do servidor e é desenhado como vazio: a lacuna é
 * informação — mostra o local montado e parado.
 */
const Sparkline = ({ points, height = 34 }: SparklineProps) => {
  const { theme } = useTheme()

  const bars = useMemo(() => fillSeriesDays(points), [points])

  if (!bars.length) return null

  const max = Math.max(...bars.map((bar) => bar.rents), 1)
  const gap = 2
  const width = bars.length * (4 + gap)

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="Reservas por dia"
    >
      {bars.map((bar, index) => {
        const barHeight = bar.rents
          ? Math.max(2, (bar.rents / max) * height)
          : 1

        return (
          <rect
            key={bar.day}
            x={index * (4 + gap)}
            y={height - barHeight}
            width={4}
            height={barHeight}
            rx={1}
            fill={bar.rents ? theme.decoration.main : theme.border.secondary}
          >
            <title>{`${new Date(`${bar.day}T00:00:00`).toLocaleDateString('pt-BR')}: ${bar.rents} reserva(s)`}</title>
          </rect>
        )
      })}
    </svg>
  )
}

export { Sparkline }
