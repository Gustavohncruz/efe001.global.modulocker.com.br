/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useDelInvoice,
  useGetContracts,
  useGetDownloadInvoiceReceipt,
  useGetInvoices,
  usePostResendInvoice
} from '@/services/financial'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetInvoicesService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration,
  contractId?: string
) => {
  const {
    data: { data: invoices, info: invoicesInfo } = {} as any,
    mutate: getInvoices,
    isLoading,
    isValidating
  } = useGetInvoices(params, options, contractId)

  return {
    invoices,
    invoicesInfo,
    getInvoices,
    loadingInvoices: isLoading,
    refreshingInvoices: isValidating
  }
}

export const useGetContractService = (contractId?: string) => {
  const {
    data: { data: contracts } = {} as any,
    isLoading,
    isValidating
  } = useGetContracts(
    contractId ? { 'id[eq]': contractId } : undefined,
    { enabled: Boolean(contractId) }
  )

  return {
    contract: contracts?.[0],
    loadingContract: isLoading || isValidating
  }
}

export const useInvoiceActions = () => {
  const { mutate: getDownloadInvoiceReceipt, isLoading: loadingDownload } =
    useGetDownloadInvoiceReceipt()

  const { mutate: delInvoice, isLoading: loadingDel } = useDelInvoice()

  const { mutate: resendInvoice, isLoading: loadingResend } =
    usePostResendInvoice()

  return {
    getDownloadInvoiceReceipt,
    delInvoice,
    resendInvoice,
    loadingAction: loadingDownload || loadingDel || loadingResend
  }
}
