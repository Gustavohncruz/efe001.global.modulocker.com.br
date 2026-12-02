import {
  useGetResidentInfoService,
  useGetResidentValidateService,
  usePutResidentEnrollService
} from '@/services/condominiums'

export const useGetValidate = (token: string) => {
  const { data: validation, isLoading: loadingValidation } =
    useGetResidentValidateService(token)

  return { validation, loadingValidation }
}

/** Busca as informações da sessão (dados do cadastro e destinatários já ativos). */
export const useGetInfo = (token: string, enabled = true) => {
  const { data: info, isLoading: loadingInfo } = useGetResidentInfoService(
    token,
    enabled
  )

  return { info, loadingInfo }
}

/** Ação de envio do cadastro. */
export const useServiceResidentEnroll = () => {
  const { mutate: putResidentEnroll, isLoading: loadingResidentEnroll } =
    usePutResidentEnrollService()

  return { putResidentEnroll, loadingResidentEnroll }
}
