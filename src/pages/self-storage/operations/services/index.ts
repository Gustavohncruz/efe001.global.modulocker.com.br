/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetOperations,
  useGetPeriodUnit,
  usePostOperation,
  usePutOperation,
  usePutActivateOperation,
  useDeleteOperations,
} from '@/services/self-storage'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetOperationsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: operationsData, info: operationsInfo } = {} as any,
    mutate: refetchOperations,
    isLoading,
    isValidating,
  } = useGetOperations(params, options)

  return {
    operationsData,
    operationsInfo,
    refetchOperations,
    loadingOperations: isLoading,
    refreshingOperations: isValidating,
  }
}

export const useOperationsActions = () => {
  const { mutate: activateOperation, isLoading: loadingActivate } =
    usePutActivateOperation()
  const { mutate: deleteOperation, isLoading: loadingDelete } =
    useDeleteOperations()

  return {
    activateOperation,
    loadingActivate,
    deleteOperation,
    loadingDelete,
  }
}

export const usePostOperationService = () => {
  const { mutate: postOperation, isLoading: operationLoading } =
    usePostOperation()
  return { postOperation, operationLoading }
}

export const usePutOperationService = () => {
  const { mutate: putOperation, isLoading: operationLoading } = usePutOperation()
  return { putOperation, operationLoading }
}

export const usePeriodUnit = () => {
  const { data: periodUnits, isLoading: loadingPeriodUnit } = useGetPeriodUnit()
  return { periodUnits, loadingPeriodUnit }
}
