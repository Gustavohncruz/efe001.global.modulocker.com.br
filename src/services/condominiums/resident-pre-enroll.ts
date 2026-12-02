import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { CustomSWRConfiguration } from '@/types/common'
import { toSearchBody } from '@/services/mlsw/to-search-body'
import type {
  IPreEnrollAckResult,
  IPreEnrollDetail,
  IPreEnrollPost,
  IPreEnrollPostResult,
  IPreEnrollSearchResponse,
  IPreEnrollSummary,
  IPreEnrollTermsInfo
} from '@/pages/condominiums/types'

export const useGetResidentPreEnrollsService = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/residents/pre-enroll', params: { condoId } },
    undefined,
    { enabled: Boolean(condoId), ...options }
  )

  return { data: data as IPreEnrollSummary[], ...rest }
}

export const useGetResidentPreEnrollService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/residents/pre-enroll/${id}` },
    undefined,
    { enabled: Boolean(id), ...options }
  )

  return { data: data as IPreEnrollDetail, ...rest }
}

export const usePostResidentPreEnrollService = () => {
  const { mutate, ...rest } = useMutate<IPreEnrollPostResult>(
    '/residents/pre-enroll',
    'POST'
  )

  const postResidentPreEnroll = async (data: IPreEnrollPost) =>
    await mutate({ data })

  return { mutate: postResidentPreEnroll, ...rest }
}

export const useResyncResidentPreEnrollService = () => {
  const { mutate, ...rest } = useMutate<{ requeued: number }>(
    '/residents/pre-enroll',
    'POST'
  )

  const resyncResidentPreEnroll = async (id: string) =>
    await mutate({ url: `/residents/pre-enroll/${id}/resync` })

  return { mutate: resyncResidentPreEnroll, ...rest }
}

export const useRenewResidentPreEnrollService = () => {
  const { mutate, ...rest } = useMutate('/residents/pre-enroll', 'POST')

  const renewResidentPreEnroll = async (id: string) =>
    await mutate({ url: `/residents/pre-enroll/${id}/renew` })

  return { mutate: renewResidentPreEnroll, ...rest }
}

/**
 * @param slug identificador do link enviado ao morador; a rota é pública e o
 * slug fica no fim da URL porque o gateway não aceita parâmetro no meio do path
 */
export const useGetResidentTermsAcceptService = (slug: string) => {
  const { data, ...rest } = useGet(
    { url: `/resident-enroll/terms-accept/${slug}` },
    undefined,
    { enabled: Boolean(slug), public: true }
  )

  return { data: data as IPreEnrollTermsInfo, ...rest }
}

export const usePostResidentTermsAcceptService = () => {
  const { mutate, ...rest } = useMutate<IPreEnrollAckResult>(
    '/resident-enroll/terms-accept',
    'POST'
  )

  const postResidentTermsAccept = async (slug: string, accepted: boolean) =>
    await mutate({
      url: `/resident-enroll/terms-accept/${slug}`,
      data: { accepted }
    })

  return { mutate: postResidentTermsAccept, ...rest }
}

export const useSearchResidentPreEnrollsService = (
  params: Record<string, unknown>
) => {
  const { data, mutate, ...rest } = useMutate('/residents/pre-enroll/search', 'POST')

  const searchPreEnrolls = async () =>
    (await mutate({ data: { ...toSearchBody(params), expand: true } })) as
      | IPreEnrollSearchResponse
      | undefined

  return {
    data: data as IPreEnrollSearchResponse,
    mutate: searchPreEnrolls,
    ...rest
  }
}

export const useGetResidentPreEnrollFiltersService = () => {
  const { data, ...rest } = useGet({ url: '/residents/pre-enroll/search/filters' })

  return { data, ...rest }
}
