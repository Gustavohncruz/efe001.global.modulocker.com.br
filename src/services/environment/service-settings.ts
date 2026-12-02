import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IServiceSettings,
  IServiceSettingsPutPayload,
  IServiceSettingsPutResult
} from '@/pages/environment/types'
import type { CustomSWRConfiguration } from '@/types/common'

export const useGetServiceSettingsListService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/service-settings' },
    undefined,
    options
  )

  return { data: data as string[] | undefined, ...rest }
}

export const useGetServiceSettingsService = (
  service?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/service-settings/${service}` },
    undefined,
    { enabled: !!service, ...options }
  )

  return { data: data as IServiceSettings | undefined, ...rest }
}

export const usePutServiceSettingsService = () => {
  const { mutate, ...rest } = useMutate('/service-settings', 'PUT')

  /**
   * @param values só as chaves alteradas; segredo ainda mascarado mantém o valor atual
   */
  const putServiceSettings = async ({
    service,
    section,
    values
  }: IServiceSettingsPutPayload) =>
    (await mutate({
      url: `/service-settings/${service}/${section}`,
      data: { values }
    })) as IServiceSettingsPutResult

  return { mutate: putServiceSettings, ...rest }
}
