import {
  useGetResidentTermsAcceptService,
  usePostResidentTermsAcceptService
} from '@/services/condominiums'

export const useServicesGetTermsAccept = (slug: string) => {
  const {
    data: termsInfo,
    error: termsError,
    isLoading: loadingTermsInfo,
    isValidating: refreshingTermsInfo,
    mutate: getTermsInfo
  } = useGetResidentTermsAcceptService(slug)

  return {
    termsInfo,
    termsError,
    loadingTermsInfo,
    refreshingTermsInfo,
    getTermsInfo
  }
}

export const useServicesAnswerTermsAccept = () => {
  const { mutate: answerTerms, isLoading: loadingAnswer } =
    usePostResidentTermsAcceptService()

  return { answerTerms, loadingAnswer }
}
