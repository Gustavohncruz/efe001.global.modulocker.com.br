/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  ICreateMlswPayload,
  IDraftSettingsCode,
  IMlsw,
  IMlswListResponse,
  IMlswSetting,
  IMlswVenueStay
} from '@/pages/mlsw/types'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import { toSearchBody } from './to-search-body'

/**
 * @param params filtros ativos da listagem, no formato `atributo[operador]`
 * @returns `mutate` dispara a busca; não roda sozinha, a tela chama quando os
 * filtros mudam
 */
export const useSearchMlswService = (
  params: (Pagination & { search?: string }) | any
) => {
  const { data, mutate, ...rest } = useMutate('/mlsw/search', 'POST')

  const searchMlsw = async () =>
    (await mutate({ data: toSearchBody(params) })) as
      | IMlswListResponse
      | undefined

  return { data: data as IMlswListResponse, mutate: searchMlsw, ...rest }
}

/**
 * @param limit teto da lista; vai no corpo e também em `params`, porque a chave
 * de cache do `useGet` só enxerga a URL e a querystring
 * @returns a página única de equipamentos que alimenta seletor e autocomplete
 */
export const useGetMlswOptionsService = (
  limit = 200,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/mlsw/search',
      method: 'POST',
      params: { limit },
      data: { limit, offset: 0 }
    },
    undefined,
    options
  )

  return { data: data as IMlswListResponse, ...rest }
}

/**
 * O equipamento inteiro, para o detalhe.
 *
 * A listagem já traz a linha completa, mas só o `findById` do ews008 carrega a
 * árvore do template — é dele que sai o desenho grande do armário.
 */
export const useGetMlswByIdService = (
  mlswId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: `/mlsw/${mlswId}` }, undefined, {
    enabled: !!mlswId,
    ...options
  })

  return { data: data as IMlsw, ...rest }
}

/**
 * Settings locais do equipamento (§8.1), na ordem do catálogo do ews008.
 *
 * A ordem é a do servidor de propósito: é o catálogo que decide como a tela se
 * organiza, e reordenar aqui faria a tela divergir do contrato sem aviso.
 */
export const useGetMlswSettingsService = (
  mlswId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mlsw/settings/${mlswId}` },
    undefined,
    { enabled: !!mlswId, ...options }
  )

  return { data: data as IMlswSetting[], ...rest }
}

/**
 * Grava as settings alteradas e enfileira o envio ao equipamento.
 *
 * Manda só o que mudou: o corpo é um mapa parcial, e reenviar tudo escreveria
 * os asteriscos por cima dos segredos que a listagem mascara.
 */
export const useUpdateMlswSettingsService = (mlswId: string) => {
  const { mutate, ...rest } = useMutate(`/mlsw/settings/${mlswId}`, 'PUT')

  const update = async (settings: Record<string, any>) =>
    (await mutate({ data: { settings } })) as IMlswSetting[]

  return { mutate: update, ...rest }
}

export const useCreateMlswService = () => {
  const { mutate, ...rest } = useMutate('/mlsw', 'POST')

  const createMlsw = async (payload: ICreateMlswPayload) =>
    (await mutate({ data: payload })) as IMlsw

  return { mutate: createMlsw, ...rest }
}

/**
 * Código que o equipamento zerado digita para baixar a configuração.
 *
 * É por id e não por serial porque o endpoint do ews008 é assim, e sai só nesta
 * consulta dedicada: a listagem não o traz, para o código não circular em toda
 * resposta de tela.
 */
export const useGetDraftSettingsCodeService = (
  mlswId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mlsw/draft-settings-code/${mlswId}` },
    undefined,
    { enabled: !!mlswId, ...options }
  )

  return { data: data as IDraftSettingsCode, ...rest }
}

/**
 * Passagens do equipamento por locais de instalação, da mais recente para a
 * mais antiga.
 */
export const useGetVenueHistoryService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mlsw-venues/history/${serialNumber}` },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IMlswVenueStay[], ...rest }
}

/**
 * Vincula o equipamento a um local. Local que ainda não existe é criado no ato
 * pelo nome — quem decide isso é o backend, e a tela só manda o texto.
 */
export const useLinkVenueService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate(`/mlsw-venues/${serialNumber}`, 'POST')

  const link = async (venue: string) => await mutate({ data: { venue } })

  return { mutate: link, ...rest }
}

/** O equipamento voltou para a base: encerra a passagem sem abrir outra */
export const useUnlinkVenueService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate(
    `/mlsw-venues/${serialNumber}`,
    'DELETE'
  )

  const unlink = async () => await mutate({})

  return { mutate: unlink, ...rest }
}
