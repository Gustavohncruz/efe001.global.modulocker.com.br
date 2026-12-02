/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetVoltsOwnersService,
  usePostVoltsDevicesTransferService
} from '@/services/voltstation'
import type { IVoltsOwnersResponse } from '../../types'

export const useServicesGetVoltsOwnersList = () => {
  const {
    data: { data: ownersData } = {} as any,
    isLoading,
    isValidating
  } = useGetVoltsOwnersService(undefined)

  return {
    ownersList: (ownersData ?? []) as IVoltsOwnersResponse[],
    loadingOwners: isLoading || isValidating
  }
}

export const useServicesVoltsTransferDevices = () => {
  const { mutate: transferDevices, isLoading: loadingTransfer } =
    usePostVoltsDevicesTransferService()

  return {
    transferDevices,
    loadingTransfer
  }
}
