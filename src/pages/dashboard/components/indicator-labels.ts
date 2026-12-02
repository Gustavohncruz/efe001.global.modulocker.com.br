import type { StatTone } from '@/components/common'
import type { IndicatorSeverity } from '@/pages/dashboard/types'

export const severityBadgeTone: Record<IndicatorSeverity, StatTone> = {
  critico: 'error',
  atencao: 'warning',
  informativo: 'default'
}

export const severityLabel: Record<IndicatorSeverity, string> = {
  critico: 'Crítico',
  atencao: 'Atenção',
  informativo: 'Informativo'
}

/**
 * @param ageSeconds idade em segundos; `null` quando desconhecida
 * @returns texto curto (`12 min`, `3 h`, `2 d`) ou `-`
 */
export const formatIndicatorAge = (ageSeconds: number | null): string => {
  if (ageSeconds === null) return '-'

  const minutes = Math.floor(ageSeconds / 60)
  if (minutes < 60) return `${minutes} min`

  const hours = Math.floor(minutes / 60)
  if (hours < 48) return `${hours} h`

  return `${Math.floor(hours / 24)} d`
}
