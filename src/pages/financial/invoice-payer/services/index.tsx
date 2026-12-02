/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetContractOwner,
  useGetInvoicePayer,
  usePostInvoicePayer,
  usePutInvoicePayer
} from '@/services/financial'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetInvoicePayersService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: invoicePayers, info: invoicePayersInfo } = {} as any,
    mutate: getInvoicePayers,
    isLoading,
    isValidating
  } = useGetInvoicePayer(params, options)

  return {
    invoicePayers,
    invoicePayersInfo,
    getInvoicePayers,
    loadingInvoicePayers: isLoading,
    refreshingInvoicePayers: isValidating
  }
}

export const useInvoicePayerMutations = () => {
  const { mutate: postInvoicePayer, isLoading: loadingPost } =
    usePostInvoicePayer()

  const { mutate: putInvoicePayer, isLoading: loadingPut } =
    usePutInvoicePayer()

  return {
    postInvoicePayer,
    putInvoicePayer,
    loadingMutation: loadingPost || loadingPut
  }
}

export const useGetInvoicePayerByIdService = (id?: string) => {
  const {
    data: { data: payers } = {} as any,
    isLoading,
    isValidating
  } = useGetInvoicePayer(id ? { 'id[eq]': id } : undefined, {
    enabled: Boolean(id)
  })

  return {
    invoicePayer: payers?.[0],
    loadingInvoicePayer: isLoading || isValidating
  }
}

export const useGetContractOwnersService = () => {
  const {
    data: { data: owners } = { data: [] },
    isLoading,
    isValidating
  } = useGetContractOwner()

  return {
    owners: owners || [],
    loadingOwners: isLoading || isValidating
  }
}
