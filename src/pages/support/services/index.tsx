/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useGetSiteVisitsService } from '@/services/support'
import { useGetLegacyModulocker } from '@/services/legacy'
import { useGetGVModulockers } from '@/services/self-storage'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import type { SupportVariant } from '../variants'

export interface SupportModulockerOption {
  id: string
  serialNumber: string
  description: string
}

export const useServicesGetSupport = (
  variant: SupportVariant,
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration,
  serialNumber?: string
) => {
  const {
    data: { data: siteVisitData, info: siteVisitInfo } = {} as any,
    mutate: getSupport,
    isLoading,
    isValidating
  } = useGetSiteVisitsService(variant.mlType, params, options, serialNumber)

  return {
    siteVisitData,
    siteVisitInfo,
    getSupport,
    loadingSiteVisit: isLoading,
    refreshingSiteVisit: isValidating
  }
}

/**
 * @returns modulockers da variante já normalizados para o select (id/serial/descrição)
 */
export const useServicesGetModulockerList = (variant: SupportVariant) => {
  const isLegacy = variant.mlType === 'Legacy'

  const { data: { data: legacyModulockers } = {} as any, isLoading: loadingLegacy } =
    useGetLegacyModulocker({ 'order[desc]': 'mlId' }, { enabled: isLegacy })

  const { data: { data: gvModulockers } = {} as any, isLoading: loadingGv } =
    useGetGVModulockers({ 'order[asc]': 'serialNumber' } as any, {
      enabled: !isLegacy
    })

  const modulockers = useMemo<SupportModulockerOption[]>(
    () =>
      ((isLegacy ? legacyModulockers : gvModulockers) ?? []).map(
        ({ id, serialNumber, description }: any) => ({
          id: id ?? '',
          serialNumber,
          description
        })
      ),
    [isLegacy, legacyModulockers, gvModulockers]
  )

  return {
    modulockers,
    loadingModulockers: isLegacy ? loadingLegacy : loadingGv
  }
}
