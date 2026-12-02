import { usePostDeviceModuleService } from '@/services/condominiums'
import { useGetModules } from '@/services/template'
import type { IModulesResponse } from '@/pages/template/types'

export const useServicesGetSystemModules = () => {
  const { data, isLoading, isValidating } = useGetModules()

  return {
    modulesData: (data ?? []) as IModulesResponse[],
    loadingModules: isLoading,
    refreshingModules: isValidating
  }
}

export const useServicesAddModule = () => {
  const { mutate: postDeviceModule, isLoading: savingModule } =
    usePostDeviceModuleService()

  return { postDeviceModule, savingModule }
}
