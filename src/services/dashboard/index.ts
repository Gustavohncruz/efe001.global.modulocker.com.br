import { useGet } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store/login.store'
import type {
  EventsParams,
  IComteleResponse,
  IConnectionLogResponse,
  IEventsResponse,
  INetworkInstabilityResponse,
  IParkStatusResponse,
  ISiteCondosInfoResponse,
  ISiteInfoResponse,
  ISiteSetModulocker,
  SiteModulockersOption
} from '@/pages/dashboard/types'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

/**
 * `/dashboard/info` varre todos os modulockers e boxes do escopo pedido; no
 * parque inteiro isso passa bem do tempo padrão do axios.
 */
const SITE_INFO_TIMEOUT = 90000

export const useGetParkStatus = () => {
  const { data, ...rest } = useGet(
    {
      url: '/parkstatus'
    },
    undefined
  )

  return {
    data: data as {
      infos: IParkStatusResponse[]
    },
    ...rest
  }
}

export const useGetSmsMessages = () => {
  const { data, ...rest } = useGet(
    {
      url: `/parkstatus/comtele`
    },
    undefined
  )

  return {
    data: data as IComteleResponse,
    ...rest
  }
}

export const useGetParkEvents = (filter: EventsParams) => {
  const { data, ...rest } = useGet(
    {
      url: `/faultyml/${filter}`
    },
    undefined
  )

  return {
    data: data as IEventsResponse[],
    ...rest
  }
}

export const useGetConnectionLog = (mlId?: string | number) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `connectionlog/${accountType}`,
      params: {
        offset: 0,
        limit: '200',
        'order[desc]': 'createdAt',
        'mlId[eq]': Number(mlId)
      }
    },
    undefined
    // options
  )

  return {
    data: data as {
      data: IConnectionLogResponse[]
      info: Pagination
    },
    ...rest
  }
}

/**
 * `/networkinstability` devolve o cache inteiro de uma vez — o controller não
 * tem filtro nem paginação, então enviar `offset`/`limit` só sujaria a chave do
 * SWR sem efeito nenhum na resposta.
 */
export const useGetInstabilityEvents = () => {
  const { data, ...rest } = useGet(
    {
      url: `/networkinstability`
    },
    undefined
  )

  return {
    data: data as INetworkInstabilityResponse,
    ...rest
  }
}

/**
 * Números da instalação. Sem `condoId` responde o parque inteiro; com `condoId`
 * o detalhamento do condomínio; com os dois, o de um único modulocker.
 */
export const useGetSiteInfo = (condoId?: string, modulockerId?: string) => {
  const scope = [condoId, condoId && modulockerId].filter(Boolean).join('/')

  const { data, ...rest } = useGet(
    {
      url: `/dashboard/info${scope ? `/${scope}` : ''}`,
      timeout: SITE_INFO_TIMEOUT
    },
    undefined
  )

  return {
    data: data as ISiteInfoResponse,
    ...rest
  }
}

/** Condomínios com modulockers offline ou violados, agrupados por condomínio. */
export const useGetSiteModulockers = (
  option: SiteModulockersOption,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `/dashboard/modulockers/${option}`
    },
    undefined,
    options
  )

  return {
    data: data as ISiteCondosInfoResponse,
    ...rest
  }
}

/**
 * Cadastro de modulockers da conta. Usa `/modulocker/set` — e não os modulockers
 * embutidos em `/condo-management` — porque `/dashboard/info` indexa pelos ids
 * deste cadastro; os de `/condo-management` são um espelho com ids próprios.
 *
 * Não dá para filtrar por condomínio na consulta: `FilterModulockerSet` só
 * aceita `id`, `modulockerId` e `serialNumber`, e o backend responde 400 a
 * qualquer outro atributo. O recorte por condomínio é feito no cliente, sobre
 * o `condoId` que vem em cada registro.
 */
export const useGetSiteSetModulockers = (options?: CustomSWRConfiguration) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/modulocker/set/${accountType}`,
      params: {
        limit: 9999,
        offset: 0
      },
      timeout: SITE_INFO_TIMEOUT
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: ISiteSetModulocker[]
      info: Pagination
    },
    ...rest
  }
}

export * from './park-evo'
export * from './park-evo-device'
export * from './platform-health'
export * from './park-evo-delivery-inbox'
export * from './park-evo-resident-outbox'
export * from './park-evo-sync-timeline'
export * from './park-selfstorage'
