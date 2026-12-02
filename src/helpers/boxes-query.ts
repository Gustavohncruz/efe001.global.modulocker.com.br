export interface BoxesQuery {
  total?: number
  bySize: Partial<Record<string, number>>
}

export interface BoxesCount {
  total: number
  bySize: Record<string, number>
}

/**
 * @param query texto do filtro de boxes: só número ("12") filtra pelo total; pares tamanho+quantidade ("M 2, g 3", "p5") filtram por tamanho
 * @returns critérios interpretados, ou `undefined` se o texto não for reconhecido
 */
export const parseBoxesQuery = (query: string): BoxesQuery | undefined => {
  const text = query.trim().toUpperCase()
  if (!text) return { bySize: {} }
  if (/^\d+$/.test(text)) return { total: Number(text), bySize: {} }

  const bySize: Partial<Record<string, number>> = {}
  for (const part of text.split(/[,;]+/)) {
    const match = part.trim().match(/^(P|M|G|GG|XG)\s*(\d+)$/)
    if (!match) return undefined
    bySize[match[1]] = Number(match[2])
  }
  return { bySize }
}

/**
 * @param count total de boxes e quantidade por tamanho
 * @param criteria resultado de `parseBoxesQuery`; `undefined` (texto inválido) não casa com nada
 * @returns se as contagens atendem aos critérios
 */
export const matchesBoxesCount = (
  count: BoxesCount,
  criteria: BoxesQuery | undefined
): boolean => {
  if (!criteria) return false
  if (criteria.total !== undefined && count.total !== criteria.total)
    return false
  return Object.entries(criteria.bySize).every(
    ([size, amount]) => (count.bySize[size] ?? 0) === amount
  )
}
