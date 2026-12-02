import type { SegOption } from '@/components/common'
import type { IModulockerResponse } from '@/pages/self-storage/types'
import type {
  ParkSelfStorageFilter,
  ParkSelfStorageRange,
  ParkSelfStorageWindow
} from '@/pages/dashboard/types'

const HORAS_DA_JANELA: Record<ParkSelfStorageWindow, number> = {
  '24h': 24,
  '7d': 7 * 24,
  '15d': 15 * 24,
  '30d': 30 * 24
}

export const JANELAS: SegOption<ParkSelfStorageWindow>[] = [
  { value: '24h', label: '24h' },
  { value: '7d', label: '7d' },
  { value: '15d', label: '15d' },
  { value: '30d', label: '30d' }
]

export const JANELA_PADRAO: ParkSelfStorageWindow = '24h'

export const ROTULO_JANELA: Record<ParkSelfStorageWindow, string> = {
  '24h': 'últimas 24 horas',
  '7d': 'últimos 7 dias',
  '15d': 'últimos 15 dias',
  '30d': 'últimos 30 dias'
}

export const isJanela = (
  value: string | null | undefined
): value is ParkSelfStorageWindow => !!value && value in HORAS_DA_JANELA

/**
 * @param marco instante final da janela, em ms; é arredondado para o minuto
 * @returns início e fim em ISO UTC
 */
export const intervaloDaJanela = (
  janela: ParkSelfStorageWindow,
  marco: number
): ParkSelfStorageRange => {
  const fim = new Date(marco)
  fim.setUTCSeconds(0, 0)
  const inicio = new Date(fim.getTime() - HORAS_DA_JANELA[janela] * 3_600_000)

  return { startDate: inicio.toISOString(), endDate: fim.toISOString() }
}

interface FiltroDef {
  titulo: string
  descricao: string
  porPagamento: boolean
}

export const FILTROS: Record<ParkSelfStorageFilter, FiltroDef> = {
  todos: {
    titulo: 'Modulockers',
    descricao: 'Todos os modulockers de guarda-volumes',
    porPagamento: false
  },
  online: {
    titulo: 'Modulockers online',
    descricao: 'Modulockers conectados',
    porPagamento: false
  },
  offline: {
    titulo: 'Modulockers offline',
    descricao: 'Modulockers desconectados',
    porPagamento: false
  },
  estornos: {
    titulo: 'Modulockers com estorno',
    descricao: 'Modulockers com locação estornada ou em estorno',
    porPagamento: true
  },
  'falhas-pagamento': {
    titulo: 'Modulockers com falha de pagamento',
    descricao: 'Modulockers com pagamento que falhou',
    porPagamento: true
  }
}

export const isFiltro = (
  value: string | undefined
): value is ParkSelfStorageFilter => !!value && value in FILTROS

/**
 * @param idsComPagamento ids dos modulockers com checkout no recorte; só vale para os filtros de pagamento
 */
export const filtrarModulockers = (
  modulockers: IModulockerResponse[],
  filtro: ParkSelfStorageFilter,
  idsComPagamento: Set<string>
): IModulockerResponse[] => {
  if (filtro === 'online') return modulockers.filter((ml) => ml.online)
  if (filtro === 'offline') return modulockers.filter((ml) => !ml.online)
  if (FILTROS[filtro].porPagamento)
    return modulockers.filter((ml) => idsComPagamento.has(ml.id))
  return modulockers
}

/**
 * @returns o ticket médio em centavos, ou `undefined` sem transação
 */
export const ticketMedio = (
  totalAmount?: number,
  totalTransactions?: number
) =>
  totalAmount !== undefined && totalTransactions
    ? Math.round(totalAmount / totalTransactions)
    : undefined
