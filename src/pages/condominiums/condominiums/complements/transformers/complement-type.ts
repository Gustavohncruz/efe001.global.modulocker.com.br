import type {
  ComplementEntry,
  IComplementTypesPayload,
  ICondominiumKindUnit,
} from '../../../types'

export type ComplementTreeNode = ComplementEntry & {
  children: ComplementTreeNode[]
}

/** Monta a árvore hierárquica de tipos de complemento a partir da lista. */
export const buildComplementTree = (
  list: ComplementEntry[]
): ComplementTreeNode[] => {
  const seen = new Set<string>()
  const unique = list.filter((item) => {
    if (seen.has(item.label)) return false
    seen.add(item.label)
    return true
  })
  const map: Record<string, ComplementTreeNode> = {}
  unique.forEach((item) => {
    map[item.label] = { ...item, children: [] }
  })
  const roots: ComplementTreeNode[] = []
  unique.forEach((item) => {
    if (item.parent && item.parent !== item.label && map[item.parent]) {
      map[item.parent].children.push(map[item.label])
    } else {
      roots.push(map[item.label])
    }
  })
  return roots
}

/** Adiciona um tipo de complemento como filho do último item da lista. */
export const addComplementEntry = (
  list: ComplementEntry[],
  label: string,
  id: string
): ComplementEntry[] => {
  const trimmed = label.trim()
  if (!trimmed) return list
  if (list.some((c) => c.label === trimmed)) return list
  const lastLabel = list.length > 0 ? list[list.length - 1].label : undefined
  return [...list, { label: trimmed, value: id, parent: lastLabel }]
}

/** Remove um tipo de complemento da lista pelo label. */
export const removeComplementEntry = (
  list: ComplementEntry[],
  label: string
): ComplementEntry[] => list.filter((c) => c.label !== label)

/** Converte os tipos de complemento do condomínio em entradas da árvore. */
export const fromKindUnitsToEntries = (
  data: ICondominiumKindUnit[]
): ComplementEntry[] => {
  const sorted = [...data].sort((a, b) => a.index - b.index)
  return sorted.map((item, i) => ({
    label: item.value,
    value: item.id,
    parent: i > 0 ? sorted[i - 1].value : undefined,
  }))
}

/** Verifica se o payload é igual aos tipos já cadastrados (evita POST desnecessário). */
export const areKindsUnchanged = (
  payload: IComplementTypesPayload,
  current: ICondominiumKindUnit[]
): boolean => {
  if (payload.kinds.length !== current.length) return false
  const sortedPayload = [...payload.kinds].sort((a, b) => a.index - b.index)
  const sortedCurrent = [...current].sort((a, b) => a.index - b.index)
  return sortedPayload.every(
    (p, i) =>
      p.index === sortedCurrent[i].index && p.value === sortedCurrent[i].value
  )
}

/** Monta o payload de criação dos tipos de complemento. */
export const toComplementTypesPayload = (
  list: ComplementEntry[],
  condoId: string
): IComplementTypesPayload => ({
  condoId,
  kinds: list.map((entry, index) => ({
    complementKindId: entry.value,
    index,
    value: entry.label,
  })),
})
