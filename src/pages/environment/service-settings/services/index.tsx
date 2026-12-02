import { useMemo } from 'react'
import {
  useGetServiceSettingsListService,
  useGetServiceSettingsService,
  usePutServiceSettingsService
} from '@/services/environment'
import { sectionDisplayLabel } from '../helpers'

/**
 * @param chosen serviço escolhido na tela; sem escolha, vale o primeiro da lista
 */
export const useServicesGetServiceSettings = (chosen?: string) => {
  const {
    data: services,
    isLoading: loadingServices
  } = useGetServiceSettingsListService()

  const service = chosen ?? services?.[0]

  const { data, mutate, isLoading, isValidating } =
    useGetServiceSettingsService(service)

  const sections = useMemo(
    () =>
      (data?.sections ?? []).map((section) => ({
        ...section,
        label: sectionDisplayLabel(section.label)
      })),
    [data?.sections]
  )

  return {
    services: services ?? [],
    service,
    loadingServices,
    sections,
    getServiceSettings: mutate,
    loadingServiceSettings: isLoading,
    refreshingServiceSettings: isValidating
  }
}

export const useServicesPutServiceSettings = () => {
  const { mutate: putServiceSettings, isLoading: loadingPut } =
    usePutServiceSettingsService()

  return { putServiceSettings, loadingPut }
}
