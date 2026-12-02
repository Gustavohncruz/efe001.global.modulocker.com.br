import { useGet, useMutate } from "@/hooks/useHttpRequest"
import type { IGetStatusCached, IHistoryResponse, ILegacyModulockerResponse } from "@/pages/legacy/types"
import { loginStore } from "@/store/login.store"
import type { CustomSWRConfiguration } from "@/types/common"

export const useGetModulockerList = () => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/modulockerLegacy/${accountType}`,
      params: {
        'order[desc]': 'mlId',
      }
    },
    undefined,
  )

  return {
    data: data as {
      data: ILegacyModulockerResponse[]
    },
    ...rest,
  }
}

export const usePostStatusCached = () => {
  const { mutate, ...rest } = useMutate('/statuscached', 'POST')

  const postStatusCached = async (serialNumber: string) =>
    await mutate({
      headers: {
        serialNumber,
      },
    })

  return { mutate: postStatusCached, ...rest }
}

export const useGetStatusCached = () => {
  const { mutate, ...rest } = useMutate('/statuscached/history', 'GET')

  const getStatusCached = async (status: IGetStatusCached) => {
    const { serialNumber, from, size = 1 } = status
    return await mutate({
      url: `/statuscached/history/${serialNumber}/${from}/${size}`,
    })
  }
  return { mutate: getStatusCached, ...rest }
}

export const useGetStatusListHistory = () => {
  const { mutate, ...rest } = useMutate('/statuscached/size', 'GET')

  const getStatusListHistory = async (serialNumber: string) =>
    await mutate({
      url: `/statuscached/size/${serialNumber}`,
    }).then((res: IHistoryResponse) => res)

  return { mutate: getStatusListHistory, ...rest }
}

export const useGetMlConnState = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `/mlconnstate/${serialNumber}`,
    },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return {
    data: data as { isConnected: boolean },
    ...rest,
  }
}

export const usePostResetApp = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/resetapp', 'POST')

  const postResetApp = async (serialNumber: string) =>
    await mutate({
      url: `/legacyactions/resetapp/${serialNumber}`,
    })

  return { mutate: postResetApp, ...rest }
}

export const usePostSilenceSiren = () => {
  const { mutate, ...rest } = useMutate('/mlactions/siren/off/', 'POST')

  const postSilenceSiren = async (modulockerId: string) => {
    const response = await mutate({
      url: `/mlactions/siren/off/${modulockerId}`,
    })

    return response
  }

  return { mutate: postSilenceSiren, ...rest }
}