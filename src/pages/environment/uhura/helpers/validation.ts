import { ACTION_KINDS, type ActionKind } from './links'

/**
 * A validação das ações antes de qualquer chamada: o que a URL pede precisa
 * fazer sentido (mesmas regras de nome do ews038), e o que a pessoa digitou
 * precisa bastar (motivo, nome da fila).
 */

/** Domínio e grupo (`notification.inapp`, `ews003`), como o ews038 aceita. */
const NAME = /^[a-z0-9][a-z0-9._-]{0,127}$/
/** Nome curto da station na rota. */
const STATION = /^[a-z][a-z0-9-]{0,62}$/

/**
 * O ews038 aceita de 3 a 500 caracteres; a tela pede 5 no mínimo: "ok" e
 * "teste" não explicam nada a quem ler o log depois.
 */
export const REASON_MIN = 5
export const REASON_MAX = 500

export interface ActionRequest {
  kind: ActionKind
  station: string
  domain: string
  group: string
  ids: string[]
  all: boolean
  id: number | null
}

export type ParsedAction =
  | { ok: true; req: ActionRequest }
  | { ok: false; message: string }

const needsQueue: ActionKind[] = [
  'parking-reprocessar',
  'parking-descartar',
  'fila-esvaziar',
  'fila-pausar',
  'fila-retomar'
]
const needsSelection: ActionKind[] = [
  'parking-reprocessar',
  'parking-descartar',
  'outbox-republicar'
]

export const parseActionRequest = (params: URLSearchParams): ParsedAction => {
  const kind = params.get('tipo') as ActionKind | null
  if (!kind || !ACTION_KINDS.includes(kind))
    return { ok: false, message: 'Ação desconhecida.' }
  const station = params.get('station') ?? ''
  const domain = params.get('domain') ?? ''
  const group = params.get('group') ?? ''
  const ids = (params.get('ids') ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
  const all = params.get('all') === 'true'
  const rawId = Number(params.get('id'))
  const id = Number.isInteger(rawId) && rawId > 0 ? rawId : null

  if (!STATION.test(station)) return { ok: false, message: 'Station inválida.' }
  if (needsQueue.includes(kind) && (!NAME.test(domain) || !NAME.test(group)))
    return { ok: false, message: 'Domínio ou grupo inválido.' }
  if (kind === 'legado-aposentar' && !NAME.test(domain))
    return { ok: false, message: 'Domínio inválido.' }
  if (needsSelection.includes(kind) && ids.length > 0 === all)
    return {
      ok: false,
      message: 'Escolha as mensagens ou "todas" — um dos dois.'
    }
  if (ids.length > 1000)
    return { ok: false, message: 'No máximo 1.000 mensagens por ação.' }
  if (kind === 'outbox-republicar' && ids.some((x) => !/^\d+$/.test(x)))
    return { ok: false, message: 'Id de outbox inválido.' }
  if (kind === 'outbox-descartar' && id === null)
    return { ok: false, message: 'Informe a linha do outbox.' }
  return { ok: true, req: { kind, station, domain, group, ids, all, id } }
}

export interface ConfirmState {
  ready: boolean
  hint: string
}

/** O confirmar só libera com motivo e, quando pedido, o nome exato da fila. */
export const confirmState = (
  reason: string,
  typed: string,
  expected: string | null
): ConfirmState => {
  const length = reason.trim().length
  if (length < REASON_MIN)
    return {
      ready: false,
      hint: `Escreva o motivo (obrigatório, pelo menos ${REASON_MIN} caracteres).`
    }
  if (length > REASON_MAX)
    return {
      ready: false,
      hint: `O motivo passa de ${REASON_MAX} caracteres.`
    }
  if (expected !== null && typed.trim() !== expected)
    return { ready: false, hint: 'Digite o nome exato da fila para liberar.' }
  return { ready: true, hint: 'Pronto para confirmar.' }
}
