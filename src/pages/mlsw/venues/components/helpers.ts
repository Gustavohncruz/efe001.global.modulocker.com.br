import dayjs from 'dayjs'
import type { IVenueSeriesPoint } from '../../types'

/**
 * As três contas que a tela de locais repete — data, número grande e duração.
 *
 * Ficam fora dos componentes porque card e painel mostram os mesmos valores: se
 * cada um formatasse do seu jeito, o mesmo local apareceria com duas datas
 * diferentes conforme onde se olha.
 */

export const formatVenueDate = (value?: string | null, fallback = '-') =>
  value ? dayjs(value).format('DD/MM/YYYY') : fallback

/** Milhares viram "1,2 mil": no card não cabe o número inteiro. */
export const compactNumber = (value: number) =>
  value >= 1000
    ? `${(value / 1000).toFixed(1).replace('.0', '')} mil`
    : String(value)

/** Dias entre a chegada e a saída — sem saída, até agora. Nunca menos de 1. */
export const daysBetween = (from: string, to?: string | null) => {
  const start = new Date(from).getTime()
  const end = to ? new Date(to).getTime() : Date.now()

  return Math.max(1, Math.round((end - start) / 86400000))
}

export type MovementGranularity = 'day' | 'week' | 'month'

export interface MovementBucket {
  start: string
  rents: number
}

/**
 * @param points série esparsa do servidor, em ordem de dia
 * @returns um ponto por dia entre o primeiro e o último, com zero onde não houve reserva
 */
export const fillSeriesDays = (points: IVenueSeriesPoint[]) => {
  if (!points.length) return []

  const byDay = new Map(points.map((point) => [point.day, point.rents]))
  const last = dayjs(points[points.length - 1].day)
  const days: IVenueSeriesPoint[] = []

  for (let at = dayjs(points[0].day); !at.isAfter(last); at = at.add(1, 'day')) {
    const key = at.format('YYYY-MM-DD')
    days.push({ day: key, rents: byDay.get(key) ?? 0 })
  }

  return days
}

/**
 * @param days série diária já preenchida por `fillSeriesDays`
 * @returns as reservas somadas por bucket; semana começa na segunda
 */
export const groupSeries = (
  days: IVenueSeriesPoint[],
  granularity: MovementGranularity
): MovementBucket[] => {
  if (granularity === 'day') {
    return days.map((point) => ({ start: point.day, rents: point.rents }))
  }

  const buckets = new Map<string, number>()

  days.forEach((point) => {
    const date = dayjs(point.day)
    const start =
      granularity === 'month'
        ? date.startOf('month')
        : date.subtract((date.day() + 6) % 7, 'day')
    const key = start.format('YYYY-MM-DD')
    buckets.set(key, (buckets.get(key) ?? 0) + point.rents)
  })

  return Array.from(buckets, ([start, rents]) => ({ start, rents }))
}

/**
 * @param days quantidade de dias cobertos pela série
 * @returns a granularidade que mantém o gráfico legível: até ~3 meses por dia, até ~1 ano por semana
 */
export const defaultGranularity = (days: number): MovementGranularity => {
  if (days <= 92) return 'day'
  if (days <= 400) return 'week'
  return 'month'
}
