import { useMemo } from 'react'
import { useGetLegacyCondoKindsService } from '@/services/legacy'
import type { ILegacyCondoKind } from '../../../types'
import { useServicesCondoContext } from '../../../helpers/condo-context'

export const useServicesLegacyCondoKinds = (condoId?: string) => {
  const { condo, loadingCondo } = useServicesCondoContext(condoId)

  const { data: kindsData, isLoading: loadingKinds } =
    useGetLegacyCondoKindsService(condo?.condoIdxLegacy)

  const legacyKinds = useMemo<ILegacyCondoKind[]>(
    () => kindsData?.kinds ?? [],
    [kindsData]
  )

  return {
    condoName: condo?.name ?? '',
    legacyKinds,
    loadingLegacyCondo: loadingCondo,
    loadingLegacyKinds: loadingKinds
  }
}
