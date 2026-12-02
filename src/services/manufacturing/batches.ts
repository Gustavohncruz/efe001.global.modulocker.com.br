/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  CreateBatchPayload,
  IManufacturedDevice,
  IManufacturingBatch,
  SeedDevicesPayload
} from '@/pages/manufacturing/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

const BASE = '/manufacturing-batches'

// Listagem paginada dos lotes de fabricação.
export const useGetManufacturingBatchesService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: BASE,
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IManufacturingBatch[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetManufacturingBatchService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/${id}`
    },
    undefined,
    { enabled: Boolean(id), ...options }
  )

  return {
    data: data as IManufacturingBatch,
    ...rest
  }
}

export const usePostBatchCreateService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postBatchCreate = async (data: CreateBatchPayload) =>
    (await mutate({ data })) as IManufacturingBatch

  return { mutate: postBatchCreate, ...rest }
}

// POST /manufacturing-batches/devices/:id — aloca N identidades (serial + uuid + QR).
// O recurso vem antes do id neste endpoint; invertido, o back devolve 404.
export const usePostSeedDevicesService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postSeedDevices = async (batchId: string, data: SeedDevicesPayload) =>
    (await mutate({
      url: `${BASE}/devices/${batchId}`,
      data
    })) as IManufacturedDevice[]

  return { mutate: postSeedDevices, ...rest }
}
