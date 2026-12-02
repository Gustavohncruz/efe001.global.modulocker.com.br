import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IAtrioArgusFrame,
  IAtrioRequest
} from '@/pages/self-storage/control-panel/types'
import type { CustomSWRConfiguration } from '@/types/common'

/**
 * @returns o último quadro, ou `[]` quando o backend responde 204 (sem quadro)
 */
export const useGetAtrioArgusFrameService = (
  serialNumber: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/atrio/actions/argus-frame/${serialNumber}` },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IAtrioArgusFrame | [] | undefined, ...rest }
}

export const usePostAtrioArgusControlService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/argus-control', 'POST')

  const setArgusEnabled = async (serialNumber: string, enabled: boolean) =>
    (await mutate({ data: { serialNumber, enabled } })) as IAtrioRequest

  return { mutate: setArgusEnabled, ...rest }
}

export const usePostAtrioArgusInputService = () => {
  const { mutate, ...rest } = useMutate('/atrio/actions/argus-input', 'POST')

  /**
   * @param x coordenada horizontal normalizada (0..1) da janela do equipamento
   * @param y coordenada vertical normalizada (0..1)
   */
  const sendArgusClick = async (serialNumber: string, x: number, y: number) =>
    await mutate({ data: { serialNumber, x, y } })

  return { mutate: sendArgusClick, ...rest }
}
