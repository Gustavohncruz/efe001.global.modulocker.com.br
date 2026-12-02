import { useEffect, useEffectEvent, type DependencyList } from 'react'

export const SEARCH_DEBOUNCE = 300

/**
 * @param search busca da listagem; roda sempre a versão do último render
 * @param deps valores que, ao mudar de referência, disparam a busca depois do atraso
 * @param enabled sem ele a busca não dispara, e voltar a `true` dispara de novo
 */
export const useDebouncedSearch = (
  search: () => unknown,
  deps: DependencyList,
  enabled = true
) => {
  const runSearch = useEffectEvent(() => {
    void search()
  })

  useEffect(() => {
    if (!enabled) return

    const timeout = setTimeout(runSearch, SEARCH_DEBOUNCE)
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps])
}
