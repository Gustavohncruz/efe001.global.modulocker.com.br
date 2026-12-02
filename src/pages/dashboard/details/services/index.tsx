import { useGetConnectionLog } from '@/services/dashboard'

export const useServicesGetConnectionLog = (mlId?: string | number) => {
  const {
    data: { data: connectionLog } = {},
    isLoading,
    mutate: getConnectionLog,
    isValidating,
  } = useGetConnectionLog(mlId)

  return {
    connectionLog,
    loadingConnectionLog: isLoading,
    refreshingConnectionLog: isValidating,
    getConnectionLog,
  }
}
