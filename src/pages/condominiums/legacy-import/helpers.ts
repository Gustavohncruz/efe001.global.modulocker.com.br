import {
  LEGACY_CONDO_FILTER,
  type ILegacyCondo,
  type LegacyCondoFilter
} from '../types'

/** Os únicos valores que o backend entende no `status`. */
export const BACKEND_STATUS_FILTERS: ReadonlySet<LegacyCondoFilter> = new Set([
  LEGACY_CONDO_FILTER.Active,
  LEGACY_CONDO_FILTER.Inactive
])

export const LEGACY_CONDO_FILTER_LABEL: Record<LegacyCondoFilter, string> = {
  [LEGACY_CONDO_FILTER.All]: 'Todos',
  [LEGACY_CONDO_FILTER.Active]: 'Ativos',
  [LEGACY_CONDO_FILTER.Inactive]: 'Inativos',
  [LEGACY_CONDO_FILTER.Imported]: 'Importados'
}

/**
 * `imported` é filtro do cliente e só alcança a página carregada — o backend
 * não tem esse status. Os demais já vieram filtrados de lá.
 */
export const filterLegacyCondos = (
  condos: ILegacyCondo[] | undefined,
  filter: LegacyCondoFilter
): ILegacyCondo[] =>
  filter === LEGACY_CONDO_FILTER.Imported
    ? (condos ?? []).filter((condo) => condo.imported)
    : (condos ?? [])

/**
 * Situação do condomínio no legado. Repete o critério do leitor do ews027
 * (`COUNT(MLMCM WHERE STMCM = 1) > 0`) em vez de inventar semântica própria.
 */
export const isLegacyCondoActive = (condo: ILegacyCondo): boolean =>
  condo.activeMcmCount > 0
