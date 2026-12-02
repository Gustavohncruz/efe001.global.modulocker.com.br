import {
  useCreateEmulatorInstanceService,
  useEmulatorInstanceAccessService,
  useGetEmulatorInstancesService,
  useRemoveEmulatorInstanceService,
  useStartEmulatorInstanceService,
  useStopEmulatorInstanceService
} from '@/services/emulators'
import {
  type EmulatorKind,
  EmulatorRuntime,
  type IEmulatorAccess,
  type IEmulatorInstance
} from '../../types'

export const STARTING_REFRESH_MS = 3000

/**
 * @param latest última resposta da listagem
 * @returns intervalo de atualização: só enquanto há instância subindo
 */
export const startingRefreshInterval = (latest?: {
  data?: IEmulatorInstance[]
}): number =>
  latest?.data?.some(
    (instance) => instance.runtime === EmulatorRuntime.starting
  )
    ? STARTING_REFRESH_MS
    : 0

export const useServicesEmulatorInstances = (kind: EmulatorKind) => {
  const { data, isLoading, isValidating, mutate } =
    useGetEmulatorInstancesService(kind, {
      refreshInterval: startingRefreshInterval
    })

  return {
    instances: data?.data ?? [],
    isLoading,
    isValidating,
    refetchInstances: () => mutate()
  }
}

export const useServicesCreateEmulatorInstance = () => {
  const { mutate: createInstance, isLoading: creatingInstance } =
    useCreateEmulatorInstanceService()

  return { createInstance, creatingInstance }
}

export const useServicesEmulatorInstanceActions = (instanceId?: string) => {
  const { mutate: startInstance, isLoading: starting } =
    useStartEmulatorInstanceService(instanceId)
  const { mutate: stopInstance, isLoading: stopping } =
    useStopEmulatorInstanceService(instanceId)
  const { mutate: removeInstance, isLoading: removingInstance } =
    useRemoveEmulatorInstanceService(instanceId)

  return {
    startInstance,
    stopInstance,
    removeInstance,
    removingInstance,
    busy: starting || stopping || removingInstance
  }
}

export const useServicesEmulatorAccess = (instanceId?: string) => {
  const { mutate } = useEmulatorInstanceAccessService(instanceId)

  return {
    requestAccess: (): Promise<IEmulatorAccess> => mutate({ data: {} })
  }
}
