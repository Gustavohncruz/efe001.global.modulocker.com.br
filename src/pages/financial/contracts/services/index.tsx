/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useDelContract,
  useDelContractAttachment,
  useDelContractDiscount,
  useDelContractSuspend,
  useGetContractAttachmentDownload,
  useGetContractAttachments,
  useGetContractOwner,
  useGetContracts,
  useGetInvoicePayer,
  usePostContract,
  usePostContractAdjustPrice,
  usePostContractAttachment,
  usePostContractDiscount,
  usePostContractReactivate,
  usePostContractWaitingAck,
  usePutContract,
  usePutContractDiscount
} from '@/services/financial'
import { useGetCondominiums } from '@/services/condominiums'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetContractsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: contractsData, info: contractsInfo } = {} as any,
    mutate: getContracts,
    isLoading,
    isValidating
  } = useGetContracts(params, options)

  return {
    contractsData,
    contractsInfo,
    getContracts,
    loadingContracts: isLoading,
    refreshingContracts: isValidating
  }
}

export const useContractsActions = () => {
  const { mutate: suspendContract, isLoading: loadingSuspend } =
    useDelContractSuspend()

  const { mutate: reactivateContract, isLoading: loadingReactivate } =
    usePostContractReactivate()

  const { mutate: endContract, isLoading: loadingEnd } = useDelContract()

  const { mutate: adjustContractPrice, isLoading: loadingAdjustPrice } =
    usePostContractAdjustPrice()

  const { mutate: postContractDiscount, isLoading: loadingPostDiscount } =
    usePostContractDiscount()

  const { mutate: putContractDiscount, isLoading: loadingPutDiscount } =
    usePutContractDiscount()

  const { mutate: delContractDiscount, isLoading: loadingDelDiscount } =
    useDelContractDiscount()

  const loadingAction = useMemo(
    () =>
      loadingSuspend ||
      loadingReactivate ||
      loadingEnd ||
      loadingAdjustPrice ||
      loadingPostDiscount ||
      loadingPutDiscount ||
      loadingDelDiscount,
    [
      loadingSuspend,
      loadingReactivate,
      loadingEnd,
      loadingAdjustPrice,
      loadingPostDiscount,
      loadingPutDiscount,
      loadingDelDiscount
    ]
  )

  return {
    suspendContract,
    reactivateContract,
    endContract,
    adjustContractPrice,
    postContractDiscount,
    putContractDiscount,
    delContractDiscount,
    loadingAction
  }
}

export const useGetContractOwnersService = (
  params?: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: owners } = { data: [] },
    mutate: getOwners,
    isLoading,
    isValidating
  } = useGetContractOwner(params, options)

  return {
    owners: owners || [],
    getOwners,
    loadingOwners: isLoading || isValidating
  }
}

export const useGetInvoicePayersService = (
  params?: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: payers } = { data: [] },
    mutate: getPayers,
    isLoading,
    isValidating
  } = useGetInvoicePayer(params, options)

  return {
    payers: payers || [],
    getPayers,
    loadingPayers: isLoading || isValidating
  }
}

export const useGetCondominiumsService = (
  params?: Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: condominiums } = { data: [] },
    mutate: getCondominiums,
    isLoading,
    isValidating
  } = useGetCondominiums(params, options)

  return {
    condominiums: condominiums || [],
    getCondominiums,
    loadingCondominiums: isLoading || isValidating
  }
}

export const useContractMutations = () => {
  const { mutate: postContract, isLoading: loadingPost } = usePostContract()
  const { mutate: putContract, isLoading: loadingPut } = usePutContract()
  const { mutate: ackContract, isLoading: loadingAck } =
    usePostContractWaitingAck()
  const { mutate: postAttachment, isLoading: loadingAttachment } =
    usePostContractAttachment()

  return {
    postContract,
    putContract,
    ackContract,
    postAttachment,
    loadingMutation:
      loadingPost || loadingPut || loadingAck || loadingAttachment
  }
}

export const useGetContractAttachmentsService = (contractId: string) => {
  const {
    data: attachments,
    mutate: getAttachments,
    isLoading,
    isValidating
  } = useGetContractAttachments(contractId)

  const { mutate: postAttachment, isLoading: loadingPost } =
    usePostContractAttachment()

  const { mutate: delAttachment, isLoading: loadingDel } =
    useDelContractAttachment()

  const { mutate: downloadAttachment, isLoading: loadingDownload } =
    useGetContractAttachmentDownload()

  return {
    attachments: attachments || [],
    getAttachments,
    postAttachment,
    delAttachment,
    downloadAttachment,
    loadingAttachments:
      isLoading || isValidating || loadingPost || loadingDel || loadingDownload
  }
}
