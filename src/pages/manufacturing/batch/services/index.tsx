/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetManufacturingBatchService,
  useGetManufacturingBatchesService,
  usePostBatchCreateService,
  usePostSeedDevicesService
} from '@/services/manufacturing'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetBatches = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: batchesData, info: batchesInfo } = {} as any,
    mutate: getBatches,
    isLoading,
    isValidating
  } = useGetManufacturingBatchesService(params, options)

  return {
    batchesData,
    batchesInfo,
    getBatches,
    isLoading,
    isValidating
  }
}

export const useServicesGetBatch = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: batch,
    mutate: getBatch,
    isLoading,
    isValidating
  } = useGetManufacturingBatchService(id, options)

  return {
    batch,
    getBatch,
    loadingBatch: isLoading || isValidating
  }
}

export const useServicesBatchActions = () => {
  const { mutate: postBatchCreate, isLoading: creating } =
    usePostBatchCreateService()
  const { mutate: postSeedDevices, isLoading: seeding } =
    usePostSeedDevicesService()

  return {
    postBatchCreate,
    creating,
    postSeedDevices,
    seeding
  }
}
