import { useLocation } from 'react-router-dom'

/**
 * @returns a rota atual com a query dos filtros, para viajar no `state` da navegação
 */
export const useCurrentPathWithFilters = () => {
  const { pathname, search } = useLocation()
  return `${pathname}${search}`
}

/**
 * @param fallback rota usada quando a navegação não trouxe origem no `state`
 * @returns a origem preservada (com os filtros da URL) ou o fallback
 */
export const useOriginPath = (fallback: string) => {
  const { state } = useLocation()
  return (state as { from?: string } | null)?.from ?? fallback
}
