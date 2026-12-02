export interface ChecklistOption {
  value: string
  label: string
  description?: string
  inheritedFrom?: string
  removed?: boolean
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/**
 * @param options opções da lista
 * @param query texto da pesquisa; vazio devolve todas
 * @returns as opções cujo rótulo ou descrição contém o texto, sem diferenciar acento nem caixa
 */
export const filterChecklistOptions = (
  options: ChecklistOption[],
  query: string
) => {
  const term = normalize(query.trim())
  if (!term) return options

  return options.filter((option) =>
    normalize(`${option.label} ${option.description ?? ''}`).includes(term)
  )
}
