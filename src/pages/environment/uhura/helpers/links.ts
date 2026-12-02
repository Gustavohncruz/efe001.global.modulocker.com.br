import type { UhuraProblem } from '@/pages/environment/types'

/**
 * Tudo o que se está olhando vai na URL — a station, o domínio × grupo, a
 * ação — para o link mandado no chat abrir a mesma fila, e o F5 não voltar ao
 * painel. A station, o parking e a fila abrem num painel lateral (`ver`); a
 * ação abre a confirmação (`tipo`).
 */
const query = (
  params: Record<string, string | number | boolean | undefined | null>
) => {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (
      value !== undefined &&
      value !== null &&
      value !== '' &&
      value !== false
    )
      search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

export const UHURA = '/ambiente/uhura'

export type UhuraSheet = 'station' | 'parking' | 'fila'

export const stationHref = (station: string) =>
  `${UHURA}${query({ ver: 'station', station })}`

export const parkingHref = (station: string, domain: string, group: string) =>
  `${UHURA}${query({ ver: 'parking', station, domain, group })}`

export const cellHref = (domain: string, group: string) =>
  `${UHURA}${query({ ver: 'fila', domain, group })}`

export type ActionKind =
  | 'parking-reprocessar'
  | 'parking-descartar'
  | 'outbox-republicar'
  | 'outbox-descartar'
  | 'fila-esvaziar'
  | 'fila-pausar'
  | 'fila-retomar'
  | 'legado-aposentar'
  | 'relay-pausar'
  | 'relay-retomar'

export const ACTION_KINDS: readonly ActionKind[] = [
  'parking-reprocessar',
  'parking-descartar',
  'outbox-republicar',
  'outbox-descartar',
  'fila-esvaziar',
  'fila-pausar',
  'fila-retomar',
  'legado-aposentar',
  'relay-pausar',
  'relay-retomar'
]

export interface ActionParams {
  station?: string
  domain?: string
  group?: string
  ids?: Array<string | number>
  all?: boolean
  id?: number
}

export const actionHref = (kind: ActionKind, params: ActionParams) =>
  `${UHURA}${query({
    tipo: kind,
    station: params.station,
    domain: params.domain,
    group: params.group,
    ids: params.ids && params.ids.length ? params.ids.join(',') : undefined,
    all: params.all,
    id: params.id
  })}`

/** O link de um problema calculado pelo ews038 (`link.page`) para o que o resolve. */
export const problemHref = (problem: UhuraProblem): string => {
  const { station = '', domain = '', group = '' } = problem.link.params
  switch (problem.link.page) {
    case 'uhura.station':
    case 'uhura.outbox':
      return stationHref(station)
    case 'uhura.parking':
      return parkingHref(station, domain, group)
    case 'uhura.fila':
      return cellHref(domain, group)
    case 'uhura.legado':
      return actionHref('legado-aposentar', { station, domain })
    default:
      return UHURA
  }
}
