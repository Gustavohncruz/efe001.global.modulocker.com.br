import {
  useGetModules,
  usePostModule,
  usePutModule,
  useDelModule,
} from '@/services/template'

export const useServicesGetTemplateModules = () => {
  const {
    data: modules,
    mutate: getModules,
    isLoading,
    isValidating,
  } = useGetModules()

  return {
    modules,
    getModules,
    loadingModules: isLoading,
    refreshingModules: isValidating,
  }
}

export const useServicesLockerManager = (isEdit: boolean) => {
  const { postModule, isLoading: loadingPost } = usePostModule()
  const { putModule, isLoading: loadingPut } = usePutModule()
  const { delModule, isLoading: loadingDel } = useDelModule()

  const saveModule = isEdit ? putModule : postModule
  const isLoading = loadingPost || loadingPut || loadingDel

  return {
    saveModule,
    delModule,
    isLoading,
  }
}
