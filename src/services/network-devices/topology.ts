import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IDiagram, INetworkNode } from '@/pages/network-devices/types'
import type { CustomSWRConfiguration } from '@/types/common'

const MODEM = '/network-device/modem'
const NODE = '/network-device/node'

/**
 * A topologia do modem, já aninhada.
 *
 * Vem montada do backend: a profundidade e a ordem dos irmãos decidem o desenho,
 * e cada tela que remontasse a árvore por conta divergiria na primeira que
 * esquecesse a ordenação.
 */
export const useGetTopologyService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({
    url: modemId ? `${MODEM}/${modemId}/topology` : undefined,
    ...options
  })

  return { data: data as INetworkNode[], ...rest }
}

export const useCreateNodeService = (modemId?: string) =>
  useMutate(`${MODEM}/${modemId}/node`, 'POST')

export const useUpdateNodeService = (nodeId?: string) =>
  useMutate(`${NODE}/${nodeId}`, 'PUT')

export const useRemoveNodeService = (nodeId?: string) =>
  useMutate(`${NODE}/${nodeId}`, 'DELETE')

export const useGetDiagramService = (
  modemId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({
    url: modemId ? `${MODEM}/${modemId}/diagram` : undefined,
    ...options
  })

  return { data: data as IDiagram, ...rest }
}

export const useSaveTopologyService = (modemId?: string) =>
  useMutate(`${MODEM}/${modemId}/topology`, 'PUT')
