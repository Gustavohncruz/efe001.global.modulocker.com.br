import type { ResidentPlatform } from '../types'

/**
 * @param condo condomínio do response; sem `version` vale o padrão da coluna no backend
 * @returns `new` só quando o condomínio declara `version: 'new'`; o resto é `legacy`
 */
export const getCondoPlatform = (condo: {
  version?: string | null
}): ResidentPlatform => (condo.version === 'new' ? 'new' : 'legacy')

export const condoDashboardPath = (condo: {
  id: string
  version?: string | null
}) =>
  `/condominiums/dashboard/${getCondoPlatform(condo) === 'new' ? 'n' : 'l'}/${condo.id}`

export type ResidentEnrollMode = 'direct' | 'invite' | 'legacy'

/**
 * @param condo condomínio do response; sem `directResidentEnroll` vale o padrão `true` do backend
 * @returns `legacy` para a plataforma legada, que cadastra pelo Delphi; senão o modo da flag
 */
export const getResidentEnrollMode = (condo: {
  version?: string | null
  directResidentEnroll?: boolean
}): ResidentEnrollMode => {
  if (getCondoPlatform(condo) === 'legacy') return 'legacy'

  return condo.directResidentEnroll === false ? 'invite' : 'direct'
}
