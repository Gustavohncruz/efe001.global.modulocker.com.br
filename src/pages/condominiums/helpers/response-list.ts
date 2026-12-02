/**
 * @param result resposta que pode vir como array ou embrulhada em `{ data }`
 * @returns a lista; vazia enquanto a resposta não chega
 */
export const toList = <T>(
  result: T[] | { data?: T[] } | null | undefined
): T[] => (Array.isArray(result) ? result : (result?.data ?? []))
