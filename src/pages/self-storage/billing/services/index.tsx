/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useGetBilling,
  useGetGVModulockers,
  useGetLocations,
} from '@/services/self-storage'
import { toYmd } from '@/helpers/filters'
import type { CustomSWRConfiguration } from '@/types/common'
import type { BillingFiltersValues, BillingOption } from '../types'

/** Listas de locais e modulockers para alimentar os filtros do faturamento. */
export const useBillingFilterOptions = (options?: CustomSWRConfiguration) => {
  const { data: localsData, isLoading: loadingLocals } = useGetLocations(
    { 'order[asc]': 'name' } as any,
    options,
  )

  const { data: modulockersData, isLoading: loadingModulockers } =
    useGetGVModulockers({ 'order[asc]': 'serialNumber' } as any, options)

  const localsOptions = useMemo<BillingOption[]>(
    () =>
      (localsData?.data ?? []).map((local) => ({
        label: local.name,
        value: local.id,
      })),
    [localsData],
  )

  const modulockersOptions = useMemo<BillingOption[]>(
    () =>
      (modulockersData?.data ?? []).map((modulocker) => ({
        label: modulocker.description || modulocker.serialNumber,
        value: modulocker.id,
      })),
    [modulockersData],
  )

  return {
    localsOptions,
    modulockersOptions,
    loadingOptions: loadingLocals || loadingModulockers,
  }
}

/** Dados de faturamento de acordo com os filtros selecionados. */
export const useBillingData = (filters: BillingFiltersValues) => {
  // O período personalizado sem as duas datas consultaria o intervalo errado:
  // no legado a consulta ficava bloqueada até início e fim estarem preenchidos.
  const customPeriodReady = Boolean(filters.startDate && filters.endDate)
  const enabled = filters.period !== 'custom' || customPeriodReady

  const params = useMemo<Record<string, unknown>>(() => {
    const result: Record<string, unknown> = {}

    if (filters.period) result.period = filters.period

    if (filters.period === 'custom' && customPeriodReady) {
      result.startDate = toYmd(filters.startDate)
      result.endDate = toYmd(filters.endDate)
    }

    if (filters.filterBy && filters.selectedIds.length > 0) {
      result[filters.filterBy] = filters.selectedIds
    }

    return result
  }, [filters, customPeriodReady])

  const { data, isLoading, isValidating, mutate } = useGetBilling(params, {
    enabled,
  })

  const billing = useMemo(() => {
    // Sem consulta habilitada o SWR devolve o resultado do período anterior —
    // exibi-lo como se fosse o período personalizado seria pior que não exibir.
    if (!enabled || !data) return undefined

    const periodDetails = [...(data.periodDetails ?? [])].sort((a, b) => {
      const aTime = a.startDate ? new Date(a.startDate).getTime() : 0
      const bTime = b.startDate ? new Date(b.startDate).getTime() : 0
      return bTime - aTime
    })

    return { ...data, periodDetails }
  }, [data, enabled])

  return {
    billing,
    loadingBilling: enabled && isLoading,
    refreshingBilling: enabled && isValidating,
    refetchBilling: mutate,
    /** `false` enquanto o período personalizado está incompleto. */
    billingEnabled: enabled,
  }
}
