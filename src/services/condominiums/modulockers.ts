import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import { ENTITY_STATE_ACTIVE } from '@/constants'
// O corpo da busca do ec025 é o mesmo contrato para qualquer recurso; reusar
// evita duas traduções que precisariam ser mantidas em sincronia.
import { toSearchBody } from '@/services/mlsw/to-search-body'
import type {
  ConnScanState,
  ICondoModulockerConnectionPayload,
  ICondoModulockerInfo,
  ICondoModulockerInfoPayload,
  ICondoModulockerLinkPayload,
  ICondoAddModulePayload,
  ICondoDeviceBoxesPayload,
  ICondoDeviceSettingsPayload,
  ICondoDeviceSettingsReconcile,
  ICondoDeviceSettingsResponse,
  ICondoMlGroupResponse,
  ICondoModulockerPayload,
  ICondoModulockerResponse,
  ICondoModulockerSearchResult,
  ICondoScanModulocker,
  ICondoSet,
  ModulockerState
} from '@/pages/condominiums/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

export const useGetCondoModulockers = (
  params?: (Pagination & { search?: string }) | Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `/devices`,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: ICondoModulockerResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

/**
 * @param params filtros ativos da listagem, no formato `atributo[operador]`
 * @returns `mutate` dispara a busca; não roda sozinha, a tela chama quando os
 * filtros mudam
 */
export const useSearchCondoModulockers = (
  params: (Pagination & { search?: string }) | Record<string, unknown>
) => {
  const { data, mutate, ...rest } = useMutate('/devices/search', 'POST')

  const searchCondoModulockers = async () =>
    (await mutate({ data: toSearchBody(params) })) as
      | ICondoModulockerSearchResult
      | undefined

  return {
    data: data as ICondoModulockerSearchResult,
    mutate: searchCondoModulockers,
    ...rest
  }
}

export const useGetModulockersByCondoService = (
  condoId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/condo-modulocker-info/condo/${condoId}` },
    undefined,
    { enabled: !!condoId, ...options }
  )

  return {
    data: data as ICondoScanModulocker[],
    ...rest
  }
}

export const useGetCondoModulockerInfoBySerialService = () => {
  const { mutate, ...rest } = useMutate('/condo-modulocker-info', 'GET')

  const getCondoModulockerInfoBySerial = async (serialNumber: string) =>
    (await mutate({ params: { 'modulocker[eq]': serialNumber } })) as
      | { data: ICondoModulockerInfo[] }
      | undefined

  return { mutate: getCondoModulockerInfoBySerial, ...rest }
}

export const usePostCondoModulockerAddService = () => {
  const { mutate, ...rest } = useMutate(
    '/condo-modulocker-info/condo/add',
    'POST'
  )

  const postCondoModulockerAdd = async (data: ICondoModulockerLinkPayload) =>
    await mutate({ data })

  return { mutate: postCondoModulockerAdd, ...rest }
}

export const usePostCondoModulockerRemoveService = () => {
  const { mutate, ...rest } = useMutate(
    '/condo-modulocker-info/condo/remove',
    'POST'
  )

  const postCondoModulockerRemove = async (data: ICondoModulockerLinkPayload) =>
    await mutate({ data })

  return { mutate: postCondoModulockerRemove, ...rest }
}

export const usePutCondoModulockerInfoService = () => {
  const { mutate, ...rest } = useMutate('/condo-modulocker-info', 'PUT')

  const putCondoModulockerInfo = async (data: ICondoModulockerInfoPayload) =>
    await mutate({ data })

  return { mutate: putCondoModulockerInfo, ...rest }
}

export const useGetDeviceBySerialService = () => {
  const { mutate, ...rest } = useMutate('/devices', 'GET')

  const getDeviceBySerial = async (serialNumber: string) =>
    (await mutate({ params: { 'serialNumber[eq]': serialNumber } })) as
      | { data: ICondoModulockerResponse[] }
      | undefined

  return { mutate: getDeviceBySerial, ...rest }
}

export const usePutModulockerConnStateService = () => {
  const { mutate, ...rest } = useMutate(
    '/condo-modulocker-info/conn-state',
    'PUT'
  )

  const putModulockerConnState = async (
    serialNumbers: string[],
    connState: ConnScanState
  ) => await mutate({ data: { serialNumbers, connState } })

  return { mutate: putModulockerConnState, ...rest }
}

/**
 * Sincroniza o cadastro dos modulockers dos condomínios com a base legada.
 * Dispara o processamento no backend; a listagem precisa ser recarregada em
 * seguida para refletir o resultado.
 */
export const usePostCondoModulockerSync = () => {
  const { mutate, ...rest } = useMutate('/devices/search/reindex', 'POST')

  const postCondoModulockerSync = async () => await mutate({ data: {} })

  return { mutate: postCondoModulockerSync, ...rest }
}

export const usePutDeviceBoxes = () => {
  const { mutate, ...rest } = useMutate('/devices/boxes', 'PUT')

  const putDeviceBoxes = async (data: ICondoDeviceBoxesPayload) =>
    await mutate({ data })

  return { mutate: putDeviceBoxes, ...rest }
}

export const useGetDeviceSettings = (serialNumber?: string) => {
  const { data, ...rest } = useGet(
    { url: `/device-settings/${serialNumber}` },
    undefined,
    { enabled: !!serialNumber }
  )

  return {
    data: data as ICondoDeviceSettingsResponse,
    ...rest
  }
}

export const usePutDeviceSettings = () => {
  const { mutate, ...rest } = useMutate('/device-settings', 'PUT')

  const putDeviceSettings = async (data: ICondoDeviceSettingsPayload) =>
    await mutate({ data })

  return { mutate: putDeviceSettings, ...rest }
}

/**
 * Pedido de reconciliação mais recente do device (`null` se nunca houve).
 * Enquanto ele estiver pendente, a consulta se repete.
 */
export const useGetDeviceSettingsReconcile = (serialNumber?: string) => {
  const { data, ...rest } = useGet<ICondoDeviceSettingsReconcile | null>(
    { url: `/device-settings/${serialNumber}/reconcile` },
    undefined,
    {
      enabled: !!serialNumber,
      refreshInterval: (latest) => (latest?.status === 'pending' ? 5000 : 0)
    }
  )

  return { data, ...rest }
}

export const usePostDeviceSettingsReconcile = (serialNumber?: string) => {
  const { mutate, ...rest } = useMutate(
    `/device-settings/${serialNumber}/reconcile`,
    'POST'
  )

  const postDeviceSettingsReconcile = async () => await mutate({ data: {} })

  return { mutate: postDeviceSettingsReconcile, ...rest }
}

export const useGetMlGroups = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet(
    { url: '/mlgroups', params: { 'state[eq]': ENTITY_STATE_ACTIVE } },
    undefined,
    options
  )

  return {
    data: data as {
      data: ICondoMlGroupResponse[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetSets = () => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet({ url: `/mltemplate/set/${accountType}` })

  return {
    data: data as {
      data: ICondoSet[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const usePostModulocker = () => {
  const { mutate, ...rest } = useMutate('/devices', 'POST')

  const postModulocker = async (data: ICondoModulockerPayload) =>
    await mutate({ data })

  return { mutate: postModulocker, ...rest }
}

export const usePostDeviceModuleService = () => {
  const { mutate, ...rest } = useMutate('/devices', 'POST')

  const postDeviceModule = async ({
    serialNumber,
    moduleTemplateId
  }: ICondoAddModulePayload) =>
    await mutate({
      url: `/devices/${serialNumber}/modules`,
      data: { moduleTemplateId }
    })

  return { mutate: postDeviceModule, ...rest }
}

export const usePutModulocker = () => {
  const { mutate, ...rest } = useMutate('/devices', 'PUT')

  const putModulocker = async (data: ICondoModulockerPayload) =>
    await mutate({ data })

  return { mutate: putModulocker, ...rest }
}

/** Cadastro do meio de conexão e do chip monitorado. */
export const usePutModulockerConnection = () => {
  const { mutate, ...rest } = useMutate('/devices/connection', 'PUT')

  const putModulockerConnection = async ({
    serialNumber,
    connectionType,
    simcardNumber
  }: ICondoModulockerConnectionPayload) =>
    await mutate({
      url: `/devices/${serialNumber}/connection`,
      data: { connectionType, simcardNumber }
    })

  return { mutate: putModulockerConnection, ...rest }
}

export const usePutModulockerState = () => {
  const { mutate, ...rest } = useMutate('/devices/state', 'PUT')

  const putModulockerState = async (
    serialNumber: string,
    state: ModulockerState
  ) =>
    await mutate({
      url: `/devices/${serialNumber}/state`,
      data: { state }
    })

  return { mutate: putModulockerState, ...rest }
}
