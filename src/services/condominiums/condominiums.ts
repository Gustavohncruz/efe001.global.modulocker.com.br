/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { unmaskCNPJ } from '@/utils'
import type {
  IComplementKind,
  IComplementTypesPayload,
  ICondoActivationResponse,
  ICondominiumCreate,
  ICondominiumInitialValues,
  ICondominiumKindUnit,
  ICondominiumResponse,
  ICondoSettings,
  ICondominiumUnitResponse,
  ICondoLocation,
  ICondoLocationPayload,
  ICondoSearchResult,
  ICondoUnitValuesPayload,
} from '@/pages/condominiums/types'
import { buildTransactionsSearchBody } from './transactions'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo,
} from '@/types/common'

interface ICepResponse {
  street: string
  neighborhood: string
  city: string
  uf: string
  zipcode: string
  erro?: boolean
}

const normalizeCep = (data: ICepResponse) => {
  if (!data || data.erro) throw new Error('CEP inválido')

  return {
    street: data.street,
    neighborhood: data.neighborhood,
    city: data.city,
    uf: data.uf,
    zipcode: data.zipcode,
  }
}

/** Monta o payload de condomínio a partir dos valores do formulário. */
const condominiumPayload = (
  values: ICondominiumInitialValues
): ICondominiumCreate => ({
  name: values.name,
  cnpj: unmaskCNPJ(values.cnpj),
  description: values.description,
  cep: values.cep.replace(/\D/g, ''),
  rua: values.rua,
  numero: values.numero,
  complemento: values.complemento,
  bairro: values.bairro,
  cidade: values.cidade,
  uf: values.uf,
  pais: values.pais,
  validityMinutes: values.validityMinutes,
  useDeliveryPsw: values.deliveryPassword,
  autoRenewExpiredDeliveries: values.autoRenewExpiredDeliveries,
})

export const useGetCondominiums = (
  params?: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/condo-management',
      params,
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: ICondominiumResponse[]
      info: PaginationInfo
    },
    ...rest,
  }
}

// Ordenação usada enquanto a listagem não escolhe nenhuma: o card mostra o
// nome, então a ordem alfabética é a que faz sentido para quem procura.
const DEFAULT_CONDO_ORDER_KEY = 'order[asc]'
const DEFAULT_CONDO_ORDER_ATTRIBUTE = 'name'

// `state` é o único filtro que o backend recebe como número (0 habilitado,
// 1 desabilitado). Nos filtros ativos ele trafega como string — porque passa
// pela URL —, e aqui volta a ser número para o corpo JSON não oscilar entre
// "0" e 0 conforme a tela tenha sido recarregada ou não.
const NUMERIC_FILTER_ATTRIBUTES = ['state']

/**
 * Corpo do POST /condo-management/search, montado a partir dos filtros ativos
 * da listagem — as mesmas chaves `atributo[operador]` usadas pelos demais
 * `/search` da plataforma.
 */
export const buildCondoSearchBody = (
  params: (Pagination & { search?: string }) | any
) => {
  const hasOrder = Object.keys(params ?? {}).some((key) =>
    key.startsWith('order[')
  )

  const body = buildTransactionsSearchBody(
    hasOrder
      ? params
      : {
          ...params,
          [DEFAULT_CONDO_ORDER_KEY]: DEFAULT_CONDO_ORDER_ATTRIBUTE
        }
  )

  return {
    ...body,
    ...(body.filters && {
      filters: body.filters.map((filter) =>
        NUMERIC_FILTER_ATTRIBUTES.includes(filter.attribute) &&
        filter.value !== '' &&
        !isNaN(Number(filter.value))
          ? { ...filter, value: Number(filter.value) }
          : filter
      )
    })
  }
}

/**
 * Busca de condomínios (POST /condo-management/search). Diferente do GET, não
 * dispara sozinha: a listagem chama o `mutate` quando os filtros mudam.
 */
export const useSearchCondominiums = (
  params: (Pagination & { search?: string }) | any
) => {
  const { data, mutate, ...rest } = useMutate(
    '/condo-management/search',
    'POST'
  )

  const searchCondominiums = async () =>
    (await mutate({ data: buildCondoSearchBody(params) })) as
      | ICondoSearchResult
      | undefined

  return {
    data: data as ICondoSearchResult,
    mutate: searchCondominiums,
    ...rest,
  }
}

export const useGetCondoById = (
  id?: string,
  state?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/condo-management',
      params: { 'id[eq]': id, ...(state ? { 'state[eq]': state } : {}) },
    },
    undefined,
    options
  )

  return {
    data: data as { data: ICondominiumResponse[] },
    ...rest,
  }
}

export const usePostCondominiums = () => {
  const { mutate, ...rest } = useMutate('/condo-management', 'POST')

  const postCondominiums = async (values: ICondominiumInitialValues) =>
    await mutate({ data: condominiumPayload(values) })

  return { mutate: postCondominiums, ...rest }
}

export const usePutCondominiums = () => {
  const { mutate, ...rest } = useMutate('/condo-management', 'PUT')

  const putCondominiums = async (
    current: ICondominiumResponse,
    values: ICondominiumInitialValues
  ) => {
    const payload: Partial<ICondominiumResponse> & ICondominiumCreate = {
      ...current,
      ...condominiumPayload(values),
    }
    delete payload.agents
    delete payload.modulockers
    return await mutate({ data: payload })
  }

  return { mutate: putCondominiums, ...rest }
}

export const usePutCondoLocationService = () => {
  const { mutate, ...rest } = useMutate('/condo-management/location', 'PUT')

  const putCondoLocation = async (payload: ICondoLocationPayload) =>
    await mutate({ data: payload })

  return { mutate: putCondoLocation, ...rest }
}

export const useGetCondoLocationsService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: '/condo-management/locations' },
    undefined,
    options
  )

  return { data: data as ICondoLocation[], ...rest }
}

export const useZipcode = () => {
  const { mutate, ...rest } = useMutate('/address/cep/', 'GET', normalizeCep as any)

  const getAddressByZipcode = async (zipcode: string) =>
    (await mutate({
      url: `/address/cep/${zipcode}`,
    })) as ReturnType<typeof normalizeCep>

  return { mutate: getAddressByZipcode, ...rest }
}

export const usePostCondoSync = () => {
  const { mutate, ...rest } = useMutate('/condo-management/synch', 'POST')

  const postCondoSync = async () => await mutate({ data: {} })

  return { mutate: postCondoSync, ...rest }
}

export const usePostCondoActivate = () => {
  const { mutate, ...rest } = useMutate('/condo-management/restore', 'POST')

  const postCondoActivate = async (id: string) =>
    await mutate({ url: `/condo-management/restore/${id}` })

  return { mutate: postCondoActivate, ...rest }
}

export const useDeleteCondoInactivate = () => {
  const { mutate, ...rest } = useMutate('/condo-management', 'DELETE')

  const deleteCondoInactivate = async (id: string) =>
    await mutate({ url: `/condo-management/${id}` })

  return { mutate: deleteCondoInactivate, ...rest }
}

/**
 * Ativação no Modulocker (instalação) — dispara o syncable que ativa o
 * condomínio em todos os seus modulockers.
 */
export const usePostCondoActivateInstallation = () => {
  const { mutate, ...rest } = useMutate('/condo-management/activate', 'POST')

  const postCondoActivateInstallation = async (id: string) =>
    await mutate({ data: { id } })

  return { mutate: postCondoActivateInstallation, ...rest }
}

/**
 * Vira a plataforma do condomínio entre `legacy` e `new`.
 *
 * É a marca que decide de que lado o condomínio é atendido: de onde sai o
 * QRCode de cadastro do morador, quem ativa o app dele, e se a edição continua
 * espelhando no Delphi. `version` vai no corpo, e não é inferido do estado
 * atual, para a chamada ser idempotente.
 */
export const useGetCondoSettingsService = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/condo-management/${condoId}/settings` },
    undefined,
    { enabled: Boolean(condoId), ...options }
  )

  return { data: data as ICondoSettings, ...rest }
}

export const usePatchCondoSettingsService = () => {
  const { mutate, ...rest } = useMutate('/condo-management', 'PATCH')

  /**
   * @param settings só os campos que mudam; o backend não toca nos demais
   */
  const patchCondoSettings = async (
    condoId: string,
    settings: Partial<ICondoSettings>
  ) =>
    (await mutate({
      url: `/condo-management/${condoId}/settings`,
      data: settings
    })) as ICondoSettings | undefined

  return { mutate: patchCondoSettings, ...rest }
}

export const usePostCondoVersion = () => {
  const { mutate, ...rest } = useMutate('/condo-management/version', 'POST')

  const postCondoVersion = async (id: string, version: string) =>
    await mutate({ data: { id, version } })

  return { mutate: postCondoVersion, ...rest }
}

/**
 * Reenvia a ativação — só permitido depois que a janela de bloqueio expira
 * (`windowTtlSeconds` <= 0 na consulta da jornada).
 */
export const usePostCondoReactivate = () => {
  const { mutate, ...rest } = useMutate(
    '/condo-management/activation/retry/',
    'POST'
  )

  const postCondoReactivate = async (id: string) =>
    await mutate({ url: `/condo-management/activation/retry/${id}` })

  return { mutate: postCondoReactivate, ...rest }
}

/** Resultado + jornada por modulocker da ativação do condomínio. */
export const useGetCondoActivation = (
  id: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet<ICondoActivationResponse>(
    { url: `/condo-management/activation/${id}` },
    undefined,
    options
  )

  return { activation: data, ...rest }
}

/** Tipos de complemento (unit-kind) cadastrados para um condomínio. */
export const useGetUnitKind = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet<
    ICondominiumKindUnit[] | { data: ICondominiumKindUnit[] }
  >({ url: `/unit-kind/${condoId}` }, undefined, {
    enabled: !!condoId,
    ...options,
  })

  return { data, ...rest }
}

/** Persiste os tipos de complemento de um condomínio. */
export const usePostUnitKind = () => {
  const { mutate, ...rest } = useMutate('/unit-kind', 'POST')

  const postUnitKind = async (data: IComplementTypesPayload) =>
    await mutate({ data })

  return { mutate: postUnitKind, ...rest }
}

/** Lista de tipos de complemento disponíveis (catálogo). */
export const useGetComplementKinds = () => {
  const { data, ...rest } = useGet(
    { url: '/complement-kinds' },
    undefined
  )

  return {
    data: data as { data: IComplementKind[] },
    ...rest,
  }
}

/** Árvore de unidades já cadastradas de um condomínio. */
export const useGetUnitKindValues = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet<
    ICondominiumUnitResponse[] | { data: ICondominiumUnitResponse[] }
  >({ url: `/unit-kind-values/${condoId}` }, undefined, {
    enabled: !!condoId,
    ...options,
  })

  return { data, ...rest }
}

/** Persiste as unidades de um condomínio. */
export const usePostUnitKindValues = () => {
  const { mutate, ...rest } = useMutate('/unit-kind-values', 'POST')

  const postUnitKindValues = async (data: ICondoUnitValuesPayload) =>
    await mutate({ data })

  return { mutate: postUnitKindValues, ...rest }
}
