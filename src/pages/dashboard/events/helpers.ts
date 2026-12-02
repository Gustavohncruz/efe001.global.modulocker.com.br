import dayjs from 'dayjs'
import type { IEventsResponse } from '../types'

/**
 * Agregações do painel de offline. Ficam fora dos componentes: `GET
 * /faultyml/offline` devolve a lista inteira, então todo indicador é conta
 * sobre o array que a tela já buscou — e conta se testa sem montar árvore
 * React.
 */

/** Faixas de tempo sem comunicação, da mais recente para a mais antiga. */
export type FaixaTempo = 'ate24h' | 'de1a3d' | 'de3a7d' | 'de7a30d' | 'mais30d'

export const FAIXAS_ORDEM: FaixaTempo[] = [
  'ate24h',
  'de1a3d',
  'de3a7d',
  'de7a30d',
  'mais30d',
]

export const FAIXA_ROTULO: Record<FaixaTempo, string> = {
  ate24h: 'Até 24h',
  de1a3d: '1 a 3 dias',
  de3a7d: '3 a 7 dias',
  de7a30d: '7 a 30 dias',
  mais30d: 'Mais de 30 dias',
}

/** Da terceira faixa em diante já não é queda passageira: é chamado parado. */
export const FAIXA_CRITICA: Record<FaixaTempo, boolean> = {
  ate24h: false,
  de1a3d: false,
  de3a7d: true,
  de7a30d: true,
  mais30d: true,
}

/**
 * Horas desde `throubleSince`. `null` quando o backend não mandou a data — o
 * evento existe, mas não entra em nenhuma faixa nem na mediana (contar como
 * zero mentiria "caiu agora").
 */
export const horasSemComunicacao = (
  evento: IEventsResponse,
  referencia: Date = new Date(),
): number | null => {
  if (!evento.throubleSince) return null

  const desde = dayjs(evento.throubleSince)
  if (!desde.isValid()) return null

  const horas = dayjs(referencia).diff(desde, 'hour', true)
  return horas < 0 ? 0 : horas
}

export const faixaDe = (horas: number): FaixaTempo => {
  if (horas < 24) return 'ate24h'
  if (horas < 24 * 3) return 'de1a3d'
  if (horas < 24 * 7) return 'de3a7d'
  if (horas < 24 * 30) return 'de7a30d'
  return 'mais30d'
}

/** Duração legível ("18h", "2d 4h", "45d"). */
export const formatarDuracao = (horas: number): string => {
  if (horas < 1) return 'menos de 1h'
  if (horas < 24) return `${Math.floor(horas)}h`

  const dias = Math.floor(horas / 24)
  const resto = Math.floor(horas % 24)

  if (dias >= 10 || resto === 0) return `${dias}d`
  return `${dias}d ${resto}h`
}

const mediana = (valores: number[]): number | null => {
  if (!valores.length) return null

  const ordenados = [...valores].sort((a, b) => a - b)
  const meio = Math.floor(ordenados.length / 2)

  return ordenados.length % 2
    ? ordenados[meio]
    : (ordenados[meio - 1] + ordenados[meio]) / 2
}

export interface PiorCaso {
  horas: number
  evento: IEventsResponse
}

export interface ResumoOffline {
  total: number
  /** Eventos sem `throubleSince` — fora das faixas, da mediana e do pior caso. */
  semData: number
  medianaHoras: number | null
  pior: PiorCaso | null
  porFaixa: Record<FaixaTempo, number>
}

export const resumirOffline = (
  eventos: IEventsResponse[],
  referencia: Date = new Date(),
): ResumoOffline => {
  const porFaixa: Record<FaixaTempo, number> = {
    ate24h: 0,
    de1a3d: 0,
    de3a7d: 0,
    de7a30d: 0,
    mais30d: 0,
  }

  const horasValidas: number[] = []
  let semData = 0
  let pior: PiorCaso | null = null

  for (const evento of eventos) {
    const horas = horasSemComunicacao(evento, referencia)
    if (horas === null) {
      semData += 1
      continue
    }

    horasValidas.push(horas)
    porFaixa[faixaDe(horas)] += 1
    if (!pior || horas > pior.horas) pior = { horas, evento }
  }

  return {
    total: eventos.length,
    semData,
    medianaHoras: mediana(horasValidas),
    pior,
    porFaixa,
  }
}

export const filtrarPorFaixa = (
  eventos: IEventsResponse[],
  faixa: FaixaTempo,
  referencia: Date = new Date(),
): IEventsResponse[] =>
  eventos.filter((evento) => {
    const horas = horasSemComunicacao(evento, referencia)
    return horas !== null && faixaDe(horas) === faixa
  })

export interface RankingCondominio {
  condo: string
  total: number
  /** Maior tempo sem comunicação dentro do condomínio. */
  maiorHoras: number | null
}

/**
 * Condomínios com mais equipamentos fora. Vários no mesmo endereço apontam
 * link ou energia do local, não defeito de equipamento — lendo só a lista crua
 * isso não aparece.
 */
export const rankingCondominios = (
  eventos: IEventsResponse[],
  referencia: Date = new Date(),
  limite = 5,
): RankingCondominio[] => {
  const porCondo = new Map<string, RankingCondominio>()

  for (const evento of eventos) {
    const condo = evento.condo?.trim() || 'Sem condomínio'
    const atual = porCondo.get(condo) ?? { condo, total: 0, maiorHoras: null }
    const horas = horasSemComunicacao(evento, referencia)

    atual.total += 1
    if (
      horas !== null &&
      (atual.maiorHoras === null || horas > atual.maiorHoras)
    ) {
      atual.maiorHoras = horas
    }

    porCondo.set(condo, atual)
  }

  return [...porCondo.values()]
    .filter((item) => item.total > 1)
    .sort(
      (a, b) => b.total - a.total || (b.maiorHoras ?? 0) - (a.maiorHoras ?? 0),
    )
    .slice(0, limite)
}

/**
 * Quem mais oscilou, por `eventsCount`. Separa o "caiu e ficou" do
 * "pisca-pisca" — problemas diferentes, com donos diferentes.
 */
export const rankingRecorrentes = (
  eventos: IEventsResponse[],
  limite = 5,
): IEventsResponse[] =>
  eventos
    .filter((evento) => (evento.eventsCount ?? 0) > 1)
    .sort((a, b) => (b.eventsCount ?? 0) - (a.eventsCount ?? 0))
    .slice(0, limite)
