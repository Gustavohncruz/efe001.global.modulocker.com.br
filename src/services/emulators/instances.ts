import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { EmulatorKind, IEmulatorInstance } from '@/pages/emulators/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/emulator-instances'

/**
 * @param kind produto cujas instâncias são listadas
 * @param options opções do SWR, como o intervalo de atualização
 * @returns as instâncias com o estado observado no cluster
 */
export const useGetEmulatorInstancesService = (
  kind: EmulatorKind,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: BASE, params: { kind } },
    undefined,
    options
  )

  return {
    data: data as { data: IEmulatorInstance[] } | undefined,
    ...rest
  }
}

export const useCreateEmulatorInstanceService = () => useMutate(BASE, 'POST')

export const useStartEmulatorInstanceService = (instanceId?: string) =>
  useMutate(`${BASE}/start/${instanceId}`, 'POST')

export const useStopEmulatorInstanceService = (instanceId?: string) =>
  useMutate(`${BASE}/stop/${instanceId}`, 'POST')

export const useRemoveEmulatorInstanceService = (instanceId?: string) =>
  useMutate(`${BASE}/${instanceId}`, 'DELETE')

export const useEmulatorInstanceAccessService = (instanceId?: string) =>
  useMutate(`${BASE}/access/${instanceId}`, 'POST')
