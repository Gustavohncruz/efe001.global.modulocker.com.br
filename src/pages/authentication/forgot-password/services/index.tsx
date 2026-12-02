import { useRecovery } from '@/services/index'

export const useServicesForgotPassword = () => {
  const { mutate: recovery, isLoading: loadingRecovery } = useRecovery()

  return {
    recovery,
    loadingRecovery,
  }
}
