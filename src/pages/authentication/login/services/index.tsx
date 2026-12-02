import { useSignIn } from '@/services/index'

export const useServicesLogin = () => {
  const { mutate: signIn, isLoading: loadingSignIn } = useSignIn()

  return {
    signIn,
    loadingSignIn,
  }
}
