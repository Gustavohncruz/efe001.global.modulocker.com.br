/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useDeletePaymentReader,
  useGetGVModulockerById,
  useGetGVModulockers,
  useGetGVSets,
  useGetPaymentReader,
  usePostModulocker,
  usePostPaymentReader,
  usePutElginInfo,
  usePutElginUse,
  usePutModulocker,
  usePutModulockerStatus
} from '@/services/self-storage'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetModulockersGvService = (
  params: Pagination & Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: modulockersGvData, info: modulockersGvInfo } = {} as any,
    mutate: getModulockersGv,
    isLoading,
    isValidating
  } = useGetGVModulockers(params, options)

  return {
    modulockersGvData,
    modulockersGvInfo,
    getModulockersGv,
    loadingModulockersGv: isLoading,
    refreshingModulockersGv: isValidating
  }
}

export const useModulockersActions = () => {
  const { mutate: putModulockerStatus, isLoading: loadingStatus } =
    usePutModulockerStatus()
  return { putModulockerStatus, loadingStatus }
}

export const useModulockerPayments = () => {
  const {
    data: paymentReaderData,
    mutate: getPaymentReader,
    isLoading: loadingGetReader
  } = useGetPaymentReader()

  const { mutate: postPaymentReader, isLoading: loadingPostReader } =
    usePostPaymentReader()

  const { mutate: deletePaymentReader, isLoading: loadingDeleteReader } =
    useDeletePaymentReader()

  const { mutate: putElginUse, isLoading: loadingPutElginUse } =
    usePutElginUse()

  const { mutate: putElginInfo, isLoading: loadingPutElginInfo } =
    usePutElginInfo()

  return {
    paymentReaderData,
    getPaymentReader,
    loadingGetReader,
    postPaymentReader,
    loadingPostReader,
    deletePaymentReader,
    loadingDeleteReader,
    putElginUse,
    loadingPutElginUse,
    putElginInfo,
    loadingPutElginInfo
  }
}

export const useGetSetsService = () => {
  const {
    data: { data: setsData } = {} as any,
    isLoading,
    isValidating
  } = useGetGVSets()
  return { setsData, loadingSets: isLoading || isValidating }
}

export const useModulockerAddService = () => {
  const { mutate: postModulocker, isLoading: savingModulocker } =
    usePostModulocker()
  return { postModulocker, savingModulocker }
}

export const useModulockerEditService = () => {
  const { mutate: putModulocker, isLoading: savingModulocker } =
    usePutModulocker()
  return { putModulocker, savingModulocker }
}

export const useModulockerByIdService = (id: string) => {
  const {
    data: { data: list } = {} as any,
    isLoading,
    isValidating
  } = useGetGVModulockerById(id)
  return {
    modulockerData: list?.[0],
    loadingModulocker: isLoading || isValidating
  }
}
