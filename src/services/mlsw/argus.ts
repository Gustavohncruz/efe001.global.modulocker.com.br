import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IMlswArgusFrame } from '@/pages/mlsw/types'
import type { CustomSWRConfiguration } from '@/types/common'

/**
 * Último frame de tela do equipamento.
 *
 * `null` não é erro: é espelhamento desligado, equipamento fora do ar ou quadro
 * expirado no cache. O painel precisa distinguir isso de falha, porque frame
 * parado é indistinguível de equipamento travado.
 */
export const useGetArgusFrameService = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mqttmlsw/argus-frame/${serialNumber}` },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IMlswArgusFrame | null, ...rest }
}

export const useArgusControlService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/argus-control', 'POST')

  const control = async (enabled: boolean) =>
    await mutate({ data: { serialNumber, enabled } })

  return { mutate: control, ...rest }
}

/** Toque em coordenada normalizada (0..1) da janela do equipamento */
export const useArgusInputService = (serialNumber: string) => {
  const { mutate, ...rest } = useMutate('/mqttmlsw/argus-input', 'POST')

  const tap = async (x: number, y: number) =>
    await mutate({ data: { serialNumber, x, y } })

  return { mutate: tap, ...rest }
}
