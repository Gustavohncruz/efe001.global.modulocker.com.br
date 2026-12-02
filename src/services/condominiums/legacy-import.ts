import useSWR from 'swr'
import axiosInstance from '@/helpers/axios'
import {
  getAuthorizationHeader,
  handleError,
  useGet,
  useMutate,
  useSessionReady
} from '@/hooks/useHttpRequest'
import type {
  ILegacyCondo,
  ILegacyCondosResponse,
  LegacyCondoFilter
} from '@/pages/condominiums/types'
import { sessionSignal } from '@/store'
import type { CustomSWRConfiguration } from '@/types/common'
import { toBackendStatus } from './to-legacy-import-params'

const BASE = '/legacy-import'

export const useGetLegacyCondosService = (
  params: { offset?: number; limit?: number; status?: LegacyCondoFilter },
  options?: CustomSWRConfiguration
) => {
  const { status, ...pagination } = params

  const { data, ...rest } = useGet(
    {
      url: `${BASE}/condos`,
      params: { ...pagination, ...toBackendStatus(status) }
    },
    undefined,
    options
  )

  return { data: data as ILegacyCondosResponse, ...rest }
}

/**
 * O catálogo inteiro do legado, pedido página a página até o `info.total`.
 *
 * A busca e os filtros da tela de importação são do cliente — o leitor do
 * ews027 só casa `id` e `site` exatos —, então eles precisam do conjunto todo:
 * com uma página só, o condomínio que caísse depois dela não aparecia nem
 * pesquisando. Página de 200 porque cada uma é uma chamada pelo barramento,
 * com tempo limite.
 */
export const useGetAllLegacyCondosService = (
  pageSize: number,
  options?: CustomSWRConfiguration
) => {
  const sessionReady = useSessionReady()
  const url = `${BASE}/condos`

  return useSWR<ILegacyCondo[]>(
    sessionReady ? `${url}?all&pageSize=${pageSize}` : null,
    async () => {
      const condos: ILegacyCondo[] = []
      let total = Infinity

      while (condos.length < total) {
        const config = {
          url,
          params: { offset: condos.length, limit: pageSize }
        }

        try {
          const { data } = await axiosInstance.request<ILegacyCondosResponse>({
            method: 'GET',
            ...config,
            signal: sessionSignal(),
            headers: getAuthorizationHeader()
          })

          const page = data?.data ?? []
          total = data?.info?.total ?? condos.length + page.length
          condos.push(...page)

          if (!page.length) break
        } catch (error) {
          handleError(error, config)
          throw error
        }
      }

      return condos
    },
    { shouldRetryOnError: false, revalidateOnFocus: false, ...options }
  )
}

/**
 * Abre a pipeline de um condomínio.
 *
 * `legacyCondoId` é o **`id`** do item da lista, que é o `UUIDINSTALL` do
 * Delphi: o DTO valida com `@IsUUID()`, então mandar outro campo produz 400 em
 * todo clique. O backend responde 409 quando já existe pipeline aberta para o
 * mesmo condomínio (índice único parcial) — a tela trata, não previne.
 */
export const usePostLegacyPipelineService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/pipelines`, 'POST')

  const createPipeline = async (legacyCondoId: string) =>
    await mutate({ data: { legacyCondoId } })

  return { mutate: createPipeline, ...rest }
}
