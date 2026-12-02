import dayjs from 'dayjs'
import type { StatTone } from '@/components/common'
import type {
  ICrashCollection,
  TCrashCollectionState,
  TCrashFindingCategory,
  TCrashSymbolsStatus
} from '../types'

export const CRASH_ANALYSIS_PATH = '/condominiums/crash-analysis'

export const POLL_INTERVAL_MS = 5000

export const COLLECTION_STATE_LABELS: Record<TCrashCollectionState, string> = {
  Pending: 'Na fila',
  Collecting: 'Coletando',
  Collected: 'Coletada',
  Analyzing: 'Analisando',
  Analyzed: 'Analisada',
  Failed: 'Falhou'
}

export const COLLECTION_STATE_TONES: Record<TCrashCollectionState, StatTone> = {
  Pending: 'default',
  Collecting: 'warning',
  Collected: 'warning',
  Analyzing: 'warning',
  Analyzed: 'success',
  Failed: 'error'
}

export const CATEGORY_LABELS: Record<TCrashFindingCategory, string> = {
  'native-crash': 'Crash nativo',
  'java-crash': 'Crash Java',
  anr: 'ANR',
  'ui-frozen': 'Tela congelada',
  'power-up': 'Inicializações'
}

export const CATEGORY_TONES: Record<TCrashFindingCategory, StatTone> = {
  'native-crash': 'error',
  'java-crash': 'error',
  anr: 'warning',
  'ui-frozen': 'warning',
  'power-up': 'default'
}

export const SYMBOLS_STATUS_LABELS: Record<TCrashSymbolsStatus, string> = {
  resolvido: 'Fonte localizada',
  'sem-simbolos': 'Sem símbolos da versão',
  'fora-do-app': 'Fora do app',
  'nao-se-aplica': ''
}

const IN_PROGRESS_STATES: TCrashCollectionState[] = [
  'Pending',
  'Collecting',
  'Collected',
  'Analyzing'
]

const REANALYZABLE_STATES: TCrashCollectionState[] = [
  'Collected',
  'Analyzed',
  'Failed'
]

export const isInProgress = (collection?: ICrashCollection) =>
  !!collection && IN_PROGRESS_STATES.includes(collection.collectionState)

export const canReanalyze = (collection?: ICrashCollection) =>
  !!collection?.collectedAt &&
  REANALYZABLE_STATES.includes(collection.collectionState)

/**
 * @param value data ISO do backend
 * @returns data e hora em pt-BR, ou `-` sem valor
 */
export const formatDateTime = (value?: string | null) =>
  value ? dayjs(value).format('DD/MM/YYYY HH:mm:ss') : '-'
