/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'
import type {
  ISettingTemplate,
  ISettingTemplatePayload
} from '@/pages/condominiums/types'

export const useGetSettingsTemplateService = (
  params: Pagination | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/settings-template',
      params: { 'order[desc]': 'createdAt', ...params }
    },
    undefined,
    options
  )

  return {
    data: data as { data: ISettingTemplate[]; info: PaginationInfo },
    ...rest
  }
}

export const usePostSettingsTemplateService = () => {
  const { mutate, ...rest } = useMutate('/settings-template', 'POST')

  const postSettingsTemplate = async ({
    options,
    ...data
  }: ISettingTemplatePayload) =>
    await mutate({
      data: {
        ...data,
        ...(data.type === 'Enum' && { options })
      }
    })

  return { mutate: postSettingsTemplate, ...rest }
}
