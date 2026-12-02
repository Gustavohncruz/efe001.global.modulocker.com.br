import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IArgusFrameResponse } from '@/pages/legacy/types'
import type { CustomSWRConfiguration } from '@/types/common'

export const useGetArgusFrameService = (
  serialNumber: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/legacyactions/argus/frame/${serialNumber}` },
    undefined,
    { enabled: !!serialNumber, ...options }
  )

  return { data: data as IArgusFrameResponse, ...rest }
}

export const useArgusControlService = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/argus/control', 'POST')

  const setArgusEnabled = async (serialNumber: string, enabled: boolean) =>
    await mutate({ data: { serialNumber, enabled } })

  return { mutate: setArgusEnabled, ...rest }
}

export const useArgusClickService = () => {
  const { mutate, ...rest } = useMutate('/legacyactions/argus/click', 'POST')

  const sendArgusClick = async (serialNumber: string, x: number, y: number) =>
    await mutate({ data: { serialNumber, x, y } })

  return { mutate: sendArgusClick, ...rest }
}
