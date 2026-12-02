/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'
import type {
  IDelSiteVisit,
  ISiteVisitEdit,
  ISiteVisitPayload,
  ISiteVisitResponse
} from '@/pages/support/types'
import type { SupportMlType } from '@/pages/support/variants'

/**
 * @param mlType discrimina o parque de modulockers da variante; vai como `mlType[eq]`
 * @param serialNumber quando presente, restringe a listagem a um modulocker
 */
export const useGetSiteVisitsService = (
  mlType: SupportMlType,
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration,
  serialNumber?: string
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const newParams = serialNumber
    ? { ...params, 'mlSerialNumber[eq]': serialNumber }
    : params

  const { data, ...rest } = useGet(
    {
      url: `/sitevisit/${accountType}`,
      params: { ...newParams, 'mlType[eq]': mlType }
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: ISiteVisitResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

/**
 * @returns object URL do blob da evidência, cacheado por id e sem revalidação
 */
export const useGetSiteVisitPicService = (picId?: string) => {
  const { data, isLoading, isValidating } = useGet(
    { url: picId ? `/sitevisit/pic/${picId}` : '', responseType: 'blob' },
    ((blob: Blob) => URL.createObjectURL(blob)) as <T, R>(data: T) => R,
    {
      enabled: Boolean(picId),
      revalidateIfStale: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 10 * 60 * 1000
    }
  )

  return {
    picUrl: data as string | undefined,
    loadingPic: isLoading || isValidating
  }
}

export const siteVisitPicKey = (picId: string) => `/sitevisit/pic/${picId}`

export const usePostSiteVisitService = () => {
  const { mutate, ...rest } = useMutate('/sitevisit/add', 'POST')

  const postSiteVisit = async (data: ISiteVisitPayload) => await mutate({ data })

  return { mutate: postSiteVisit, ...rest }
}

export const usePutSiteVisitService = () => {
  const { mutate, ...rest } = useMutate('/sitevisit/edit', 'PUT')

  const putSiteVisit = async (data: ISiteVisitEdit) => await mutate({ data })

  return { mutate: putSiteVisit, ...rest }
}

export const usePostSiteVisitPicService = () => {
  const { mutate, ...rest } = useMutate('/sitevisit/pic', 'POST')

  const postSiteVisitPic = async (data: FormData) =>
    await mutate({
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })

  return { mutate: postSiteVisitPic, ...rest }
}

export const useDeleteSiteVisitService = () => {
  const { mutate, ...rest } = useMutate('/sitevisit/delete', 'DELETE')

  const deleteSiteVisit = async (data: IDelSiteVisit) => await mutate({ data })

  return { mutate: deleteSiteVisit, ...rest }
}

export const useDeleteSiteVisitPicService = () => {
  const { mutate, ...rest } = useMutate('/sitevisit/pic', 'DELETE')

  const deleteSiteVisitPic = async (picId: string) =>
    await mutate({ url: `/sitevisit/pic/${picId}` })

  return { mutate: deleteSiteVisitPic, ...rest }
}
