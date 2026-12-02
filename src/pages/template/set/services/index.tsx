import {
  useGetModules,
  useGetSets,
  usePostSet,
  usePutSet,
  useRemoveSet
} from '@/services/template'

export const useServicesGetTemplateSets = () => {
  const { data: sets, mutate: getSets, isLoading, isValidating } = useGetSets()

  return {
    sets,
    getSets,
    loadingSets: isLoading,
    refreshingSets: isValidating
  }
}

export const useServicesGetModules = () => {
  const {
    data: modules,
    mutate: getModules,
    isLoading,
    isValidating
  } = useGetModules()

  return {
    modules,
    getModules,
    loadingModules: isLoading || isValidating
  }
}

export const useServicesSetManager = (isEdit?: boolean) => {
  const { postSet, isLoading: loadingPost } = usePostSet()
  const { putSet, isLoading: loadingPut } = usePutSet()

  const { removeSet, isLoading: loadingDel } = useRemoveSet()

  const saveSet = isEdit ? putSet : postSet
  const isLoading = loadingPost || loadingPut || loadingDel

  return {
    saveSet,
    removeSet,
    isLoading
  }
}
