/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  ICampaignDeviceOption,
  IManufacturedDevice,
  IMlswDeviceOption,
  UpdateFlashStatePayload
} from '@/pages/manufacturing/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

const BASE = '/manufactured-devices'

// Opções enxutas de dispositivo para o picker de alvos das campanhas OTA.
export const useGetCampaignDeviceOptionsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/devices',
      params
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: ICampaignDeviceOption[]
      info: PaginationInfo
    },
    ...rest
  }
}

/**
 * Alvos do guarda-volumes para as campanhas OTA.
 *
 * A busca é `POST` com a pesquisa no corpo — é o contrato do serviço de MLSW.
 * Como o corpo não entra na chave de cache do `useGet`, este hook só serve a
 * consultas de corpo constante, que é o caso do picker (limit/offset fixos).
 *
 * Mora aqui, e não em `services/mlsw`, porque o domínio MLSW ainda não foi
 * migrado e a fabricação é hoje a única consumidora.
 */
export const useGetMlswDeviceOptionsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: '/mlsw/search',
      method: 'POST',
      data: { limit: params?.limit ?? 20, offset: params?.offset ?? 0 }
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IMlswDeviceOption[]
      info: PaginationInfo
    },
    ...rest
  }
}

// Listagem paginada dos dispositivos fabricados.
export const useGetManufacturedDevicesService = (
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
      data: IManufacturedDevice[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetManufacturedDeviceService = (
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
    data: data as IManufacturedDevice,
    ...rest
  }
}

// PATCH /manufactured-devices/flash-state/:id — ajuste manual do estado de gravação.
// O recurso vem antes do id neste endpoint; invertido, o back devolve 404.
export const usePatchFlashStateService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'PATCH')

  const patchFlashState = async (id: string, data: UpdateFlashStatePayload) =>
    (await mutate({
      url: `${BASE}/flash-state/${id}`,
      data
    })) as IManufacturedDevice

  return { mutate: patchFlashState, ...rest }
}
