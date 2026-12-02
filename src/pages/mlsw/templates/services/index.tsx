import { useGetSets, useRemoveSet } from '@/services/template'
import type { Pagination } from '@/types/common'
import type { IMlswTemplateListResponse } from '../../types'

export const useServicesGetMlswTemplates = (params?: Pagination) => {
  const { data, mutate: getTemplates, isLoading, isValidating } =
    useGetSets(params)

  return {
    templates: data as unknown as IMlswTemplateListResponse | undefined,
    getTemplates,
    loadingTemplates: isLoading,
    refreshingTemplates: isValidating
  }
}

export const useServicesRemoveMlswTemplate = () => {
  const { removeSet, isLoading } = useRemoveSet()

  return {
    removeTemplate: removeSet,
    loadingRemove: isLoading
  }
}
