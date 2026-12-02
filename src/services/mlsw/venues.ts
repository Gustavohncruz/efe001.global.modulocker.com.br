/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IMlswValidatorTestPayload,
  IMlswValidatorTestResult,
  IMlswVenueCardListResponse,
  IMlswVenueListResponse,
  IMlswVenueOverview,
  IMlswVenueSetting,
  IMlswVenueUpsertPayload
} from '@/pages/mlsw/types'
import type { CustomSWRConfiguration } from '@/types/common'
import { toSearchBody } from './to-search-body'

/**
 * @param params filtros ativos da listagem, no formato `atributo[operador]`
 * @returns `mutate` dispara a busca; não roda sozinha, a tela chama quando os
 * filtros mudam
 */
export const useSearchMlswVenuesService = (params: any) => {
  const { data, mutate, ...rest } = useMutate('/mlsw-venues/search', 'POST')

  const searchVenues = async () =>
    (await mutate({ data: toSearchBody(params) })) as
      | IMlswVenueCardListResponse
      | undefined

  return {
    data: data as IMlswVenueCardListResponse,
    mutate: searchVenues,
    ...rest
  }
}

/**
 * O painel do local numa requisição só.
 *
 * As quatro perguntas — quem está aqui, quem já passou, quanto rendeu, em que
 * dias — são feitas juntas; buscar aba por aba faria o painel montar aos
 * pedaços na frente do operador.
 */
export const useGetVenueOverviewService = (
  venueId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mlsw-venues/overview/${venueId}` },
    undefined,
    { enabled: !!venueId, ...options }
  )

  return { data: data as IMlswVenueOverview, ...rest }
}

/**
 * @param limit teto da lista; vai no corpo e também em `params`, porque a chave
 * de cache do `useGet` só enxerga a URL e a querystring — sem isso os dois
 * consumidores desta busca (autocomplete com 50, referência com 200)
 * compartilhariam a mesma resposta
 * @returns a página única de locais usada como cadastro de referência
 */
export const useGetVenueOptionsService = (
  limit = 200,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/mlsw-venues/search',
      method: 'POST',
      params: { limit },
      data: { limit, offset: 0 }
    },
    undefined,
    options
  )

  return { data: data as IMlswVenueListResponse, ...rest }
}

export const useCreateVenueService = () => {
  const { mutate, ...rest } = useMutate('/mlsw-venues', 'POST')

  const create = async (payload: IMlswVenueUpsertPayload) =>
    await mutate({ data: payload })

  return { mutate: create, ...rest }
}

/** Edição de nome e local; o histórico de passagens não muda */
export const useUpdateVenueService = (venueId: string) => {
  const { mutate, ...rest } = useMutate(`/mlsw-venues/${venueId}`, 'PUT')

  const update = async (payload: IMlswVenueUpsertPayload) =>
    await mutate({ data: payload })

  return { mutate: update, ...rest }
}

/** Settings da instalação, na ordem do ews008 */
export const useGetVenueSettingsService = (
  venueId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mlsw-venues/settings/${venueId}` },
    undefined,
    { enabled: !!venueId, ...options }
  )

  return { data: data as IMlswVenueSetting[], ...rest }
}

/**
 * Grava as settings da instalação; o ews008 as grava em cada equipamento do
 * evento e enfileira o envio. Manda só o que mudou.
 */
export const useUpdateVenueSettingsService = (venueId: string) => {
  const { mutate, ...rest } = useMutate(
    `/mlsw-venues/settings/${venueId}`,
    'PUT'
  )

  const update = async (settings: Record<string, any>) =>
    (await mutate({ data: { settings } })) as IMlswVenueSetting[]

  return { mutate: update, ...rest }
}

/** Roda o script de validação contra entradas de exemplo, sem gravar nada */
export const useTestValidatorService = () => {
  const { mutate, ...rest } = useMutate('/mlsw-venues/validator/test', 'POST')

  const test = async (payload: IMlswValidatorTestPayload) =>
    (
      (await mutate({ data: payload })) as {
        results: IMlswValidatorTestResult[]
      }
    ).results

  return { mutate: test, ...rest }
}
