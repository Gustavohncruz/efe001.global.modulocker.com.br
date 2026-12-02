/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from "@/hooks/useHttpRequest"
import { loginStore } from "@/store/login.store"
import type { CustomSWRConfiguration, Pagination, PaginationInfo } from "@/types/common"
import type { ILegacyModulockerPayload, ILegacyModulockerResponse } from "@/pages/legacy/types"

export const useGetLegacyModulocker = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/modulockerLegacy/${accountType}`,
      params,
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: ILegacyModulockerResponse[]
      info: PaginationInfo
    },
    ...rest,
  }
}

export const usePostAddLegacyModulocker = () => {
  const { mutate, ...rest } = useMutate('/modulockerLegacy', 'POST')

  const postAddLegacyModulocker = async (data: ILegacyModulockerPayload) =>
    await mutate({
      data,
    }).then((res) => {
      return res
    })

  return { mutate: postAddLegacyModulocker, ...rest }
}

export const usePostConnModulocker = () => {
  const { mutate, ...rest } = useMutate('/modulockerLegacy', 'POST')

  const postConnModulocker = async (serialNumber: string, action: 'activate' | 'deactivate') => await mutate({
    url: `/modulockerLegacy/${action}/${serialNumber}`
  })

  return { mutate: postConnModulocker, ...rest }
}