/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IVoltsFileEdit,
  IVoltsFileResponse
} from '@/pages/voltstation/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetVoltsFilesService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/voltstation/media',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IVoltsFileResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

/**
 * Carrega a miniatura de uma mídia como object URL, com cache por id via SWR.
 * A mesma miniatura é baixada uma única vez por sessão (sem revalidação), de
 * modo que a listagem e recarregamentos reaproveitam o blob.
 */
export const useGetVoltsFileThumbnail = (fileId?: string) => {
  const { data, isLoading, isValidating } = useGet(
    {
      url: fileId ? `/voltstation/media/download/thumbnail/${fileId}` : '',
      responseType: 'blob'
    },
    ((blob: Blob) => URL.createObjectURL(blob)) as <T, R>(data: T) => R,
    {
      enabled: Boolean(fileId),
      revalidateIfStale: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 10 * 60 * 1000
    }
  )

  return {
    thumbnailUrl: data as string | undefined,
    loadingThumbnail: isLoading || isValidating
  }
}

/**
 * Carrega o vídeo de uma mídia como object URL sob demanda (ao abrir o player).
 */
export const useGetVoltsFileVideo = (fileId?: string) => {
  const { data, isLoading, isValidating } = useGet(
    {
      url: fileId ? `/voltstation/media/download/video/${fileId}` : '',
      responseType: 'blob'
    },
    ((blob: Blob) => URL.createObjectURL(blob)) as <T, R>(data: T) => R,
    {
      enabled: Boolean(fileId),
      revalidateIfStale: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 10 * 60 * 1000
    }
  )

  return {
    videoUrl: data as string | undefined,
    loadingVideo: isLoading || isValidating
  }
}

export const usePostVoltsFileUploadService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/media/upload', 'POST')

  const postFileUpload = async (data: FormData) =>
    await mutate({
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })

  return { mutate: postFileUpload, ...rest }
}

export const usePutVoltsFileDescriptionService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/media', 'PUT')

  const putFileDescription = async (data: IVoltsFileEdit) =>
    await mutate({ data })

  return { mutate: putFileDescription, ...rest }
}

export const useDeleteVoltsFileService = () => {
  const { mutate, ...rest } = useMutate('/voltstation/media', 'DELETE')

  const deleteFile = async (fileId: string) =>
    await mutate({ url: `/voltstation/media/${fileId}` })

  return { mutate: deleteFile, ...rest }
}
