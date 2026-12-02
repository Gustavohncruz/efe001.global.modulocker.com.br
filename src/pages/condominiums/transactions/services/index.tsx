/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useGetAgentsByCondo,
  useGetDeliveryPictures,
  useGetDeliveryVideos,
  useGetTransactionById,
  useGetTransactions,
  useExportTransactions,
  useGetWhatsappMessage,
  usePostTransactionsAppend,
  usePostTransactionsCancel,
  usePostTransactionsCollect,
  usePostTransactionsHandle,
  usePostTransactionsRenew,
  usePostTransactionsPickupExtendedService,
  usePostTransactionsPickupExtendedWhatsappService,
  toWhatsappPhone,
} from '@/services/condominiums'
import type { IPickupExtendedRecipient } from '@/pages/condominiums/types'
import type { Pagination } from '@/types/common'

export const useGetTransactionsService = (
  params: (Pagination & { search?: string }) | any,
  condoId?: string
) => {
  const {
    data,
    mutate: getTransactions,
    isLoading,
  } = useGetTransactions(params, condoId)

  const { data: transactionsData, info: transactionsInfo } = data ?? ({} as any)

  return {
    transactionsData,
    transactionsInfo,
    getTransactions,
    /** Primeira busca: ainda não há lista na tela, então vale o skeleton. */
    loadingTransactions: isLoading && !data,
    refreshingTransactions: isLoading,
  }
}

export const useExportTransactionsService = (
  params: (Pagination & { search?: string }) | any,
  condoId?: string
) => {
  const { mutate: exportTransactions, isLoading } = useExportTransactions(
    params,
    condoId
  )

  return {
    exportTransactions,
    loadingExportTransactions: isLoading,
  }
}

export const useGetTransactionByIdService = (deliveryId?: string) => {
  const {
    data: transactionData,
    mutate: getTransaction,
    isLoading,
    isValidating,
  } = useGetTransactionById(deliveryId)

  return {
    transactionData,
    getTransaction,
    loadingTransaction: isLoading,
    refreshingTransaction: isValidating,
  }
}

export const useDeliveryVideosService = (deliveryId?: string) => {
  const { data, mutate: getVideos, isLoading, isValidating } =
    useGetDeliveryVideos(deliveryId)

  return {
    videos: data,
    getVideos,
    loadingVideos: isLoading,
    refreshingVideos: isValidating
  }
}

export const useDeliveryPicturesService = (deliveryId?: string) => {
  const { data, mutate: getPictures, isValidating } =
    useGetDeliveryPictures(deliveryId)

  return {
    pictures: data,
    getPictures,
    refreshingPictures: isValidating
  }
}

export const useWhatsappMessage = () => {
  const { mutate: getWhatsappMessage, isLoading } = useGetWhatsappMessage()

  return {
    getWhatsappMessage,
    loadingWhatsappMessage: isLoading,
  }
}

export const useTransactionsActions = () => {
  const { mutate: renewTransactions, isLoading: loadingRenew } =
    usePostTransactionsRenew()
  const { mutate: cancelTransactions, isLoading: loadingCancel } =
    usePostTransactionsCancel()

  const {
    data: collectData,
    mutate: collectTransaction,
    isLoading: loadingCollect,
  } = usePostTransactionsCollect()

  const {
    data: appendData,
    mutate: appendTransaction,
    isLoading: loadingAppend,
  } = usePostTransactionsAppend()

  const {
    data: handleData,
    mutate: handleTransaction,
    isLoading: loadingHandle,
  } = usePostTransactionsHandle()

  const { mutate: getAgentsByCondo, isLoading: loadingAgents } =
    useGetAgentsByCondo()

  // As ações de QR Code (coletar/adicionar/tratar) retornam um ticket; o mais
  // recente entre elas alimenta o modal de QR Code.
  const qrCodeData = useMemo(
    () => collectData || appendData || handleData,
    [collectData, appendData, handleData]
  )

  return {
    renewTransactions,
    cancelTransactions,
    collectTransaction,
    appendTransaction,
    handleTransaction,
    getAgentsByCondo,
    qrCodeData,
    loadingAction:
      loadingRenew ||
      loadingCancel ||
      loadingCollect ||
      loadingAppend ||
      loadingHandle ||
      loadingAgents,
  }
}

export const useServicesPickupExtended = (deliveryId: string) => {
  const { mutate: postPickupExtended, isLoading: generatingPickupExtended } =
    usePostTransactionsPickupExtendedService()

  const {
    mutate: postPickupExtendedWhatsapp,
    isLoading: sendingPickupExtendedWhatsapp,
  } = usePostTransactionsPickupExtendedWhatsappService()

  const generatePickupExtended = (
    expiresIntervalHours: number,
    residentPhone?: string
  ) => {
    const phone = toWhatsappPhone(residentPhone)

    return postPickupExtended({
      id: deliveryId,
      expiresIntervalHours,
      ...(phone ? { phone } : {}),
    })
  }

  const sendPickupExtendedWhatsapp = (
    expiresIntervalHours: number,
    { name, phone }: IPickupExtendedRecipient
  ) =>
    postPickupExtendedWhatsapp({
      id: deliveryId,
      expiresIntervalHours,
      name,
      phone: toWhatsappPhone(phone),
    })

  return {
    generatePickupExtended,
    generatingPickupExtended,
    sendPickupExtendedWhatsapp,
    sendingPickupExtendedWhatsapp,
  }
}
