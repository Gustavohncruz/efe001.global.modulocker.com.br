import { useCallback, useState } from 'react'

/**
 * @param ids ids dos itens exibidos na página, na ordem da listagem
 * @returns a seleção em massa e as ações que a `SelectionToolbar` consome
 */
const useSelection = (ids: string[]) => {
  const [selected, setSelected] = useState<string[]>([])

  const visible = selected.filter((id) => ids.includes(id))
  if (visible.length !== selected.length) setSelected(visible)

  const toggle = useCallback(
    (id: string) =>
      setSelected((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      ),
    []
  )

  const toggleAll = useCallback(
    () => setSelected((prev) => (prev.length === ids.length ? [] : ids)),
    [ids]
  )

  const clear = useCallback(() => setSelected([]), [])

  return {
    selected,
    count: selected.length,
    isPlural: selected.length > 1,
    toggle,
    toggleAll,
    clear
  }
}

export { useSelection }
