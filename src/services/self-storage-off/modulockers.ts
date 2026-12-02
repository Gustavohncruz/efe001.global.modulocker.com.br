/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type {
  IGvOffDraftSetting,
  IGvOffModulockerResponse
} from '@/pages/self-storage-off/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetGvOffModulockersService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/gvoffline/set/${accountType}`,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IGvOffModulockerResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePostGvOffGenPinService = () => {
  const { mutate, ...rest } = useMutate('/gvoffline/pin', 'POST')

  const postGvOffGenPin = async (pin: string) =>
    await mutate({
      data: { pin }
    })

  return { postGvOffGenPin, ...rest }
}

export const usePutGvOffDraftSettingsService = () => {
  const { mutate, ...rest } = useMutate('/draftsettings', 'PUT')

  const putGvOffDraftSettings = async (data: IGvOffDraftSetting) =>
    await mutate({
      data
    })

  return { putGvOffDraftSettings, ...rest }
}
