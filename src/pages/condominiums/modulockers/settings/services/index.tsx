import {
  useGetDeviceSettings,
  useGetDeviceSettingsReconcile,
  useGetSettingsTemplateService,
  usePostSettingsTemplateService,
  usePostDeviceSettingsReconcile,
  usePutDeviceSettings
} from '@/services/condominiums'
import type {
  ISettingTemplate,
  ISettingTemplatePayload
} from '@/pages/condominiums/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetDeviceSettingsService = (serialNumber?: string) => {
  const { data, mutate, isLoading, isValidating } =
    useGetDeviceSettings(serialNumber)

  return {
    settings: data?.settings,
    getDeviceSettings: mutate,
    loadingSettings: isLoading,
    refreshingSettings: isValidating
  }
}

export const useDeviceSettingsActions = () => {
  const { mutate: putDeviceSettings, isLoading: loadingPut } =
    usePutDeviceSettings()

  return { putDeviceSettings, loadingPut }
}

export const useDeviceSettingsReconcileService = (serialNumber?: string) => {
  const { data, mutate } = useGetDeviceSettingsReconcile(serialNumber)
  const { mutate: postReconcile, isLoading: loadingReconcile } =
    usePostDeviceSettingsReconcile(serialNumber)

  return {
    reconcile: data,
    getReconcile: mutate,
    postReconcile,
    loadingReconcile
  }
}

export const useServicesGetSettingsTemplate = (
  params: Pagination | Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: settingsTemplateData, info: settingsTemplateInfo } = {} as {
      data?: ISettingTemplate[]
      info?: PaginationInfo
    },
    mutate: getSettingsTemplate,
    isLoading,
    isValidating
  } = useGetSettingsTemplateService(params, options)

  return {
    settingsTemplateData,
    settingsTemplateInfo,
    getSettingsTemplate,
    loadingSettingsTemplate: isLoading,
    refreshingSettingsTemplate: isValidating
  }
}

export const useServicesPostSettingsTemplate = () => {
  const { mutate, isLoading } = usePostSettingsTemplateService()

  return {
    postSettingsTemplate: (data: ISettingTemplatePayload) => mutate(data),
    savingSettingsTemplate: isLoading
  }
}
