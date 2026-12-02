import { plural } from './format'
import type { UhuraTone } from './tones'

/**
 * "12 mensagens · 3 selecionadas" no parking. `null` é contagem que não
 * chegou (lendo, ou a station respondeu erro): não é "0 mensagens".
 */
export const parkingCount = (left: number | null, selected: number) =>
  left === null
    ? 'contagem indisponível'
    : `${plural(left, 'mensagem', 'mensagens')}${selected ? ` · ${plural(selected, 'selecionada', 'selecionadas')}` : ''}`

/** Parking com mensagem é problema; vazio é o estado bom; sem contagem, neutro. */
export const parkingCountTone = (left: number | null): UhuraTone =>
  left === null ? 'neutral' : left ? 'danger' : 'ok'

/** A espiada traz no máximo uma página: diz quando a lista é só parte do total. */
export const parkingShown = (shown: number, left: number) =>
  shown < left ? `mostrando ${shown} de ${left}` : `${shown} na lista`

/** Pendentes do outbox, ou que o overview não respondeu. */
export const stationCount = (pending: number | null) =>
  pending === null
    ? 'overview sem resposta'
    : `${plural(pending, 'pendente', 'pendentes')} no outbox`

export const stationCountTone = (pending: number | null): UhuraTone =>
  pending ? 'danger' : pending === 0 ? 'ok' : 'neutral'

export const stationEmptyText = (reachable: boolean) =>
  reachable
    ? 'Nada parado aqui — outbox vazio.'
    : 'Sem dados: a station não respondeu.'
