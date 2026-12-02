import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IResidentInfo,
  IResidentPayload,
  IResidentValidate
} from '@/pages/condominiums/types'

export const useGetResidentValidateService = (token: string) => {
  const { data, ...rest } = useGet(
    { url: `/resident-enroll/validate/${token}` },
    undefined,
    { enabled: Boolean(token), public: true }
  )

  return { data: data as IResidentValidate, ...rest }
}

/**
 * Informações da sessão de cadastro. Só é buscado após o aceite dos termos
 * (`enabled`), evitando expor os dados antes da confirmação.
 */
export const useGetResidentInfoService = (token: string, enabled = true) => {
  const { data, ...rest } = useGet(
    { url: `/resident-enroll/session-info/${token}` },
    undefined,
    { enabled: enabled && Boolean(token), public: true }
  )

  return { data: data as IResidentInfo, ...rest }
}

/** Envia (PUT) os destinatários do cadastro. */
export const usePutResidentEnrollService = () => {
  const { mutate, ...rest } = useMutate<IResidentInfo>(
    '/resident-enroll/session-info',
    'PUT'
  )

  // O response é o cadastro gravado (IResidentInfo): é dele que saem os ids
  // gerados pelo back — o do cadastro e o de cada destinatário criado agora.
  const putResidentEnroll = async (
    token: string,
    data: IResidentPayload
  ): Promise<IResidentInfo | undefined> =>
    await mutate({ url: `/resident-enroll/session-info/${token}`, data })

  return { mutate: putResidentEnroll, ...rest }
}
