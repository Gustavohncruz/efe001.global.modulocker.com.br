import { useMemo } from 'react'
import { useGetAdminByCondo, useGetCondoById } from '@/services/condominiums'
import { useLoginStore } from '@/store'
import type { CustomSWRConfiguration } from '@/types/common'
import { upperToFirstLetter } from '@/utils'
import { getCondoPlatform, getResidentEnrollMode } from './condo-platform'
import { getTransactionMenuAccess } from './transaction-menu-access'

export const useServicesCondoContext = (
  condoId?: string,
  state?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, isLoading, isValidating, mutate } = useGetCondoById(
    condoId,
    state,
    {
      ...options,
      enabled: Boolean(condoId) && (options?.enabled ?? true)
    }
  )

  const condo = condoId ? data?.data?.[0] : undefined

  return {
    condo,
    condoName: upperToFirstLetter(condo?.name ?? ''),
    condoPlatform: condo ? getCondoPlatform(condo) : undefined,
    condoEnrollMode: condo ? getResidentEnrollMode(condo) : undefined,
    getCondo: mutate,
    loadingCondo: Boolean(condoId) && isLoading,
    refreshingCondo: isValidating
  }
}

export const useServicesCondoAdmin = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, isLoading } = useGetAdminByCondo(condoId ?? '', {
    ...options,
    enabled: Boolean(condoId) && (options?.enabled ?? true)
  })

  return { adminData: data, loadingAdmin: isLoading }
}

/**
 * @param condoId condomínio da listagem; sem ele a conta nunca é tratada como masterAdmin
 * @returns as ações e o Detalhes liberados para a conta logada nas encomendas do condomínio
 */
export const useTransactionMenuAccess = (condoId?: string) => {
  const { currentAccount, user } = useLoginStore()
  const isCondoManager = currentAccount?.type === 'condomanager'

  const { condo } = useServicesCondoContext(condoId, undefined, {
    enabled: isCondoManager
  })

  const isMasterAdmin =
    isCondoManager && !!user?.id && condo?.masterAdmin?.userId === user.id

  return useMemo(
    () =>
      getTransactionMenuAccess(
        currentAccount?.type,
        currentAccount?.profile,
        isMasterAdmin
      ),
    [currentAccount?.type, currentAccount?.profile, isMasterAdmin]
  )
}
