/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetWppMessageDetailService,
  useGetWppMessagesService
} from '@/services/whatsapp'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetWppMessages = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: messagesData, info: messagesInfo } = {} as any,
    mutate: getWppMessages,
    isLoading,
    isValidating
  } = useGetWppMessagesService(params, options)

  return {
    messagesData,
    messagesInfo,
    getWppMessages,
    loadingMessages: isLoading,
    refreshingMessages: isValidating
  }
}

export const useServicesGetWppMessageDetail = (
  messageId?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: message } = {} as any,
    mutate: getWppMessage,
    isLoading,
    isValidating
  } = useGetWppMessageDetailService(messageId, options)

  return {
    message,
    getWppMessage,
    loadingMessage: isLoading || isValidating
  }
}
