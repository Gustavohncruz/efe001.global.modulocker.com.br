import { useResetPassword } from '@/services/index'

export const useServicesResetPassword = () => {
  const { mutate: resetPassword, isLoading: loadingResetPassword } =
    useResetPassword()

  return {
    resetPassword,
    loadingResetPassword,
  }
}
