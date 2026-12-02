import { BACKEND_STATUS_FILTERS } from '@/pages/condominiums/legacy-import/helpers'
import type { LegacyCondoFilter } from '@/pages/condominiums/types'

/**
 * Traduz o filtro da tela para o que o backend entende.
 *
 * `all` e `imported` **não** viram parâmetro: o contrato só aceita `active` e
 * `inactive`, e o leitor do ews027 trata qualquer outro valor como `all`.
 * Mandar `status=imported` devolveria a lista inteira parecendo filtrada.
 */
export const toBackendStatus = (
  filter?: LegacyCondoFilter
): { status?: LegacyCondoFilter } =>
  filter && BACKEND_STATUS_FILTERS.has(filter) ? { status: filter } : {}
