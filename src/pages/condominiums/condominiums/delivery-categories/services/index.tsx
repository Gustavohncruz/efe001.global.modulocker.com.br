import { useMemo } from 'react'
import {
  useChangeUnitsStateService,
  useCreateCondoPolicyService,
  useGetCategoryHistoryService,
  useGetCondoPoliciesService,
  useGetDeliveryCategoriesService,
  usePreRegisterUnitsService,
  usePutDeliveryCategoriesService,
  useSearchCondoModulockers,
  useUpdateCondoPolicyService
} from '@/services/condominiums'
import { useServicesUnitTree } from '../../../helpers/unit-tree'

/**
 * @param at data ISO da consulta; sem ela, a estrutura atual
 * @returns árvore do condomínio, níveis da árvore (nome do `tbl_008`) e as Categorias
 */
export const useServicesDeliveryCategories = (condoId: string, at?: string) => {
  const { condoName, kinds, tree, loadingCondo, loadingUnitTree } =
    useServicesUnitTree(condoId)
  const {
    data: categoriesData,
    isLoading: loadingCategories,
    isValidating: refreshingCategories,
    mutate: getCategories
  } = useGetDeliveryCategoriesService(condoId, at)

  const levels = useMemo(() => kinds.map((kind) => kind.value), [kinds])

  return {
    condoName,
    tree,
    levels,
    categoriesData,
    getCategories,
    loadingCategories: loadingCondo || loadingUnitTree || loadingCategories,
    refreshingCategories
  }
}

export const useServicesScopeModulockers = (serialNumbers: string[]) => {
  const { data, mutate, isLoading } = useSearchCondoModulockers({
    'serialNumber[in]': serialNumbers.join(','),
    limit: Math.max(serialNumbers.length, 1),
    offset: 0
  })

  return { modulockersData: data?.data ?? [], searchModulockers: mutate, loadingModulockers: isLoading }
}

export const useServicesDeliveryCategoriesActions = () => {
  const { mutate: putCategories, isLoading: savingCategories } = usePutDeliveryCategoriesService()
  const { mutate: updatePolicy, isLoading: savingPolicies } = useUpdateCondoPolicyService()
  const { mutate: changeUnitsState, isLoading: changingUnits } = useChangeUnitsStateService()
  const { mutate: preRegisterUnits, isLoading: preRegistering } = usePreRegisterUnitsService()

  return {
    putCategories,
    updatePolicy,
    changeUnitsState,
    preRegisterUnits,
    savingCategories: savingCategories || savingPolicies,
    changingUnits,
    preRegistering
  }
}

export const useServicesCategoryHistory = (condoId: string, categoryId?: string) => {
  const { data, isLoading, mutate } = useGetCategoryHistoryService(condoId, categoryId)

  return { historyData: data, loadingHistory: isLoading, getHistory: mutate }
}

export const useServicesCondoPolicies = (condoId: string) => {
  const { data: policiesData, isLoading: loadingPolicies } = useGetCondoPoliciesService(condoId)
  const { mutate: createPolicy, isLoading: creating } = useCreateCondoPolicyService()
  const { mutate: updatePolicy, isLoading: updating } = useUpdateCondoPolicyService()

  return { policiesData, loadingPolicies, createPolicy, updatePolicy, savingPolicy: creating || updating }
}
