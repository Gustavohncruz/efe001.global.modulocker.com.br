import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IContractAttachment,
  IContractAttachmentsPayload,
  IContractDiscountPayload,
  IContractResponse
} from '@/pages/financial/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetContracts = (
  params?: (Pagination & { search?: string }) | Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: 'contract', params }, undefined, options)

  return {
    data: data as { data: IContractResponse[]; info: PaginationInfo },
    ...rest
  }
}

export const usePostContract = () => {
  const { mutate, ...rest } = useMutate('/contract', 'POST')

  const postContract = async (data: FormData) =>
    await mutate({
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })

  return { mutate: postContract, ...rest }
}

export const usePutContract = () => {
  const { mutate, ...rest } = useMutate('/contract', 'PUT')

  const putContract = async (data: FormData) =>
    await mutate({
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })

  return { mutate: putContract, ...rest }
}

export const usePostContractWaitingAck = () => {
  const { mutate, ...rest } = useMutate('/contract/ack', 'POST')

  const postContractWaitingAck = async ({
    contractId,
    data
  }: {
    contractId: string
    data: FormData
  }) =>
    await mutate({
      url: `/contract/${contractId}/ack`,
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })

  return { mutate: postContractWaitingAck, ...rest }
}

interface ContractActionPayload {
  contractId: string
  justification: string
}

export const useDelContractSuspend = () => {
  const { mutate, ...rest } = useMutate('/contract', 'DELETE')

  const delContractSuspend = async ({
    contractId,
    justification
  }: ContractActionPayload) =>
    await mutate({
      url: `/contract/${contractId}/billings`,
      data: { justification }
    })

  return { mutate: delContractSuspend, ...rest }
}

export const usePostContractReactivate = () => {
  const { mutate, ...rest } = useMutate('/contract', 'POST')

  const postContractReactivate = async ({
    contractId,
    justification
  }: ContractActionPayload) =>
    await mutate({
      url: `/contract/${contractId}/reactivate`,
      data: { justification }
    })

  return { mutate: postContractReactivate, ...rest }
}

export const useDelContract = () => {
  const { mutate, ...rest } = useMutate('/contract', 'DELETE')

  const delContract = async ({
    contractId,
    justification
  }: ContractActionPayload) =>
    await mutate({
      url: `/contract/${contractId}`,
      data: { justification }
    })

  return { mutate: delContract, ...rest }
}

export const usePostContractAdjustPrice = () => {
  const { mutate, ...rest } = useMutate('/contract', 'POST')

  const postContractAdjustPrice = async ({
    contractId,
    justification,
    newPrice
  }: {
    contractId: string
    justification: string
    newPrice: number
  }) =>
    await mutate({
      url: `/contract/${contractId}/adjust-price`,
      data: { justification, newPrice }
    })

  return { mutate: postContractAdjustPrice, ...rest }
}

export const usePostContractDiscount = () => {
  const { mutate, ...rest } = useMutate('/invoice-pending', 'POST')

  const postContractDiscount = async (data: IContractDiscountPayload) => {
    const { type, ...rest } = data
    await mutate({ url: `/invoice-pending/${type}`, data: rest })
  }

  return { mutate: postContractDiscount, ...rest }
}

export const usePutContractDiscount = () => {
  const { mutate, ...rest } = useMutate('/invoice-pending', 'PUT')

  const putContractDiscount = async ({
    id,
    valueType,
    adjustmentValue,
    reason
  }: IContractDiscountPayload) => {
    await mutate({
      url: '/invoice-pending',
      data: { id, valueType, adjustmentValue, reason }
    })
  }

  return { mutate: putContractDiscount, ...rest }
}

export const useDelContractDiscount = () => {
  const { mutate, ...rest } = useMutate('/invoice-pending', 'DELETE')

  const delContractDiscount = async (discountId: string) =>
    await mutate({ url: `/invoice-pending/${discountId}` })

  return { mutate: delContractDiscount, ...rest }
}

export const useGetContractAttachments = (contractId: string) => {
  const { data, ...rest } = useGet({
    url: `/contract/${contractId}/attachments`
  })

  return { data: data as IContractAttachment[], ...rest }
}

export const usePostContractAttachment = () => {
  const { mutate, ...rest } = useMutate('/contract', 'POST')

  const postContractAttachment = async ({
    contractId,
    attachments
  }: IContractAttachmentsPayload) => {
    const formData = new FormData()
    attachments.forEach((file) => formData.append('attachments', file))
    await mutate({ url: `/contract/${contractId}/attachments`, data: formData })
  }

  return { mutate: postContractAttachment, ...rest }
}

export const useDelContractAttachment = () => {
  const { mutate, ...rest } = useMutate('/contract/attachments', 'DELETE')

  const delContractAttachment = async (attachmentId: string) =>
    await mutate({ url: `/contract/attachments/${attachmentId}` })

  return { mutate: delContractAttachment, ...rest }
}

export const useGetContractAttachmentDownload = () => {
  const { mutate, ...rest } = useMutate('/contract/attachments', 'GET')

  const getContractAttachmentDownload = async (attachmentId: string) =>
    await mutate({
      url: `/contract/attachments/${attachmentId}/download`,
      responseType: 'blob'
    })

  return { mutate: getContractAttachmentDownload, ...rest }
}
