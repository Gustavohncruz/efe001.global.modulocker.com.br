const ENTITY_STATE_INDEX: Record<string, string> = {
  active: '0',
  inactive: '1',
  toDeleteLater: '2',
  locked: '3'
}

export const ENTITY_STATE_ACTIVE = ENTITY_STATE_INDEX.active

/**
 * @param state nome do estado como o backend serializa no response (`active`,
 * `inactive`, `toDeleteLater`, `locked`)
 * @returns o índice que os filtros `state[eq]` exigem, ou `undefined` quando o
 * nome não é um dos estados conhecidos
 */
export const entityStateIndex = (state?: string): string | undefined =>
  state ? ENTITY_STATE_INDEX[state] : undefined
