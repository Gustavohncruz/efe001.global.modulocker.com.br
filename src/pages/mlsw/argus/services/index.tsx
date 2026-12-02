import {
  useArgusControlService,
  useArgusInputService,
  useGetArgusFrameService
} from '@/services/mlsw'
import type { CustomSWRConfiguration } from '@/types/common'

export const useServicesArgus = (
  serialNumber?: string,
  options?: CustomSWRConfiguration
) => {
  const { data: frame } = useGetArgusFrameService(serialNumber, options)

  const { mutate: toggleMirroring, isLoading: switching } =
    useArgusControlService(serialNumber ?? '')

  const { mutate: sendTap } = useArgusInputService(serialNumber ?? '')

  return { frame, toggleMirroring, switching, sendTap }
}
