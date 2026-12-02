import { useGet } from '@/hooks/useHttpRequest'
import type { ILegacyCondoKinds } from '@/pages/condominiums/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/condo-admin/legacy-condos'

/**
 * @param condoIdxLegacy o `condoIdxLegacy` do condomínio, não o `id` do ews034
 */
export const useGetLegacyCondoKindsService = (
  condoIdxLegacy?: number,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/${condoIdxLegacy}/kinds` },
    undefined,
    { enabled: Boolean(condoIdxLegacy), ...options }
  )

  return { data: data as ILegacyCondoKinds, ...rest }
}
