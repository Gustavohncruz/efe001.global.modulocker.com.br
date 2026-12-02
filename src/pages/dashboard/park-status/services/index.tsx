import { useGetParkStatus, useGetSmsMessages } from '@/services/dashboard'

export const useServicesGetParkStatus = () => {
  const {
    data: { infos: parkStatus } = {},
    isLoading,
    mutate: getParkStatus,
    isValidating,
  } = useGetParkStatus()

  return {
    parkStatus,
    getParkStatus,
    loadingParkStatus: isLoading || isValidating,
  }
}

export const useServicesGetSmsMessages = () => {
  const {
    data: smsMessages,
    isLoading,
    mutate: getSmsMessages,
    isValidating,
  } = useGetSmsMessages()

  return {
    smsMessages,
    getSmsMessages,
    loadingSmsMessages: isLoading || isValidating,
  }
}
