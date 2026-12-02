import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  PlatformActionResult,
  PlatformHealthSnapshot,
  PlatformIndicator
} from '@/pages/dashboard/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/platform-health'

export const useGetPlatformIndicatorsService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/indicators` },
    undefined,
    options
  )

  return { data: data as PlatformHealthSnapshot, ...rest }
}

/**
 * @param key chave do indicador; a lista de itens vem junto
 * @param itemsLimit quantos itens trazer — o backend limita a 200
 */
export const useGetPlatformIndicatorService = (
  key: string,
  itemsLimit = 50,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/indicators/${key}`, params: { itemsLimit } },
    undefined,
    { enabled: !!key, ...options }
  )

  return { data: data as PlatformIndicator, ...rest }
}

/**
 * Executa uma ação de reparo. Um item só é uma lista de um — o backend não
 * distingue, e a tela decide se manda um ou vários.
 */
export const usePostPlatformActionService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/indicators`, 'POST')

  const runAction = async (
    key: string,
    action: string,
    ids: string[],
    params?: Record<string, string>
  ) =>
    (await mutate({
      url: `${BASE}/indicators/${key}/actions/${action}`,
      data: params ? { ids, params } : { ids }
    })) as PlatformActionResult

  return { mutate: runAction, ...rest }
}

export interface DeviceBoxState {
  tag: number
  size: string
  available: boolean
  reason?: string
  delivery?: { id: string; code: string; deliveredAt: string }
}

/**
 * @param serialNumber equipamento a ler ao vivo; sem serial não busca
 */
export const useGetDeviceBoxesService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mqtt/automated-delivery/boxes/${serialNumber ?? ''}` },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as { boxes: DeviceBoxState[] } | undefined, ...rest }
}
