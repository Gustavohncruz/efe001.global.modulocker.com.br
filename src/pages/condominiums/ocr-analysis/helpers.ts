import type { StatTone } from '@/components/common'
import type {
  IOcrCaptureStats,
  IOcrTimings,
  TOcrConfidence,
  TOcrOutcomeAction,
  TOcrReadingMode
} from '../types'

export const EMPTY_METRIC = '—'

export const CONFIDENCE_LABELS: Record<TOcrConfidence, string> = {
  Confident: 'Confiante',
  Ambiguous: 'Ambígua',
  NotFound: 'Não encontrada'
}

export const CONFIDENCE_TONES: Record<TOcrConfidence, StatTone> = {
  Confident: 'success',
  Ambiguous: 'warning',
  NotFound: 'error'
}

export const READING_MODE_LABELS: Record<TOcrReadingMode, string> = {
  dirigida: 'Dirigida',
  'sem-layout': 'Sem layout'
}

export const OUTCOME_LABELS: Record<TOcrOutcomeAction, string> = {
  confirmed: 'Confirmou',
  readAgain: 'Leu de novo',
  keyboard: 'Digitou no teclado',
  closed: 'Fechou a tela',
  abandoned: 'Saiu por outro caminho'
}

export const TIMING_LABELS: { key: keyof IOcrTimings; label: string }[] = [
  { key: 'photo', label: 'Foto' },
  { key: 'orient', label: 'Orientação' },
  { key: 'detect', label: 'Detecção' },
  { key: 'recognize', label: 'Reconhecimento' },
  { key: 'ocr', label: 'OCR' },
  { key: 'wait', label: 'Espera' },
  { key: 'registry', label: 'Cadastro' },
  { key: 'match', label: 'Casamento' },
  { key: 'total', label: 'Total' }
]

/**
 * @param value número a exibir
 * @param digits casas decimais fixas
 * @returns número em pt-BR com vírgula decimal
 */
export const formatDecimal = (value: number, digits: number) =>
  value.toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  })

/**
 * @param ms duração da fase; `-1` indica fase que não rodou
 */
export const formatTiming = (ms?: number | null) =>
  ms == null || ms < 0 ? '-' : `${ms} ms`

/**
 * @returns taxa de acerto (Confident / total) em %, ou `—` sem capturas
 */
export const formatHitRate = (stats?: IOcrCaptureStats) =>
  stats?.total
    ? `${formatDecimal((stats.confident / stats.total) * 100, 1)}%`
    : EMPTY_METRIC

/**
 * @returns tempo médio em segundos com uma casa, ou `—` quando o backend manda null
 */
export const formatAverageTime = (stats?: IOcrCaptureStats) =>
  stats?.avgTotalMs == null
    ? EMPTY_METRIC
    : `${formatDecimal(stats.avgTotalMs / 1000, 1)} s`
