/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetLegacyTransactionDetails,
  useGetLegacyTransactions,
  usePostLegacyTransactionAppend,
  usePostLegacyTransactionCancel,
  usePostLegacyTransactionCollect,
  usePostLegacyTransactionPickupExtended,
  usePostLegacyTransactionPickupExtendedWhatsapp,
  usePostLegacyTransactionRenew
} from '@/services/legacy'
import type { Pagination } from '@/types/common'

export const useGetLegacyTransactionsService = (
  params: (Pagination & { search?: string }) | any,
  condoId?: string
) => {
  const {
    data,
    mutate: getLegacyTransactions,
    isLoading
  } = useGetLegacyTransactions(params, condoId)

  const { data: transactionsData, info: transactionsInfo } = data ?? ({} as any)

  return {
    transactionsData,
    transactionsInfo,
    getLegacyTransactions,
    loadingTransactions: isLoading && !data,
    refreshingTransactions: isLoading
  }
}

export const useLegacyTransactionDetailsService = (transactionId?: string) => {
  const {
    data: transactionData,
    mutate: getTransaction,
    isLoading,
    isValidating
  } = useGetLegacyTransactionDetails(transactionId)

  return {
    transactionData,
    getTransaction,
    loadingTransaction: isLoading,
    refreshingTransaction: isValidating
  }
}

export const useLegacyTransactionsActions = () => {
  const { mutate: cancelTransaction, isLoading: loadingCancel } =
    usePostLegacyTransactionCancel()
  const { mutate: renewTransaction, isLoading: loadingRenew } =
    usePostLegacyTransactionRenew()
  const { mutate: collectTransaction, isLoading: loadingCollect } =
    usePostLegacyTransactionCollect()
  const { mutate: appendTransaction, isLoading: loadingAppend } =
    usePostLegacyTransactionAppend()
  const { mutate: pickupExtendedTransaction, isLoading: loadingPickupExtended } =
    usePostLegacyTransactionPickupExtended()
  const {
    mutate: pickupExtendedWhatsapp,
    isLoading: loadingPickupExtendedWhatsapp
  } = usePostLegacyTransactionPickupExtendedWhatsapp()

  return {
    cancelTransaction,
    renewTransaction,
    collectTransaction,
    appendTransaction,
    pickupExtendedTransaction,
    pickupExtendedWhatsapp,
    loadingAction:
      loadingCancel ||
      loadingRenew ||
      loadingCollect ||
      loadingAppend ||
      loadingPickupExtended ||
      loadingPickupExtendedWhatsapp
  }
}
