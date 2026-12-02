import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IResidentImportBatch,
  IResidentImportItem,
  IResidentImportPage,
  IResidentImportRow,
  ResidentImportItemStatus
} from '@/pages/condominiums/types'
import type { CustomSWRConfiguration } from '@/types/common'

export const useGetResidentImport = (
  importId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/residents/import/${importId}` },
    undefined,
    { enabled: Boolean(importId), ...options }
  )

  return { data: data as IResidentImportBatch, ...rest }
}

export const useGetResidentImportItems = (
  importId?: string,
  params?: { status?: ResidentImportItemStatus; page?: number },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/residents/import/${importId}/items`, params },
    undefined,
    { enabled: Boolean(importId), ...options }
  )

  return { data: data as IResidentImportPage<IResidentImportItem>, ...rest }
}

export const useGetResidentImportItem = (
  importId?: string,
  itemId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/residents/import/${importId}/items/${itemId}` },
    undefined,
    { enabled: Boolean(importId && itemId), ...options }
  )

  return { data: data as IResidentImportItem, ...rest }
}

export const usePostResidentImportRetry = () => {
  const { mutate, ...rest } = useMutate('/residents/import', 'POST')

  const postResidentImportRetry = async (importId: string) =>
    await mutate({ url: `/residents/import/${importId}/retry` })

  return { mutate: postResidentImportRetry, ...rest }
}

export const usePutResidentImportItem = () => {
  const { mutate, ...rest } = useMutate('/residents/import', 'PUT')

  const putResidentImportItem = async (
    importId: string,
    itemId: string,
    data: IResidentImportRow
  ) =>
    await mutate({
      url: `/residents/import/${importId}/items/${itemId}`,
      data
    })

  return { mutate: putResidentImportItem, ...rest }
}
