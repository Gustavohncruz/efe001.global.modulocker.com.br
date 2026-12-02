/* eslint-disable @typescript-eslint/no-explicit-any */

import dayjs from 'dayjs'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IMlswRentDetail,
  IMlswRentListResponse,
  IMlswSearchDescriptor
} from '@/pages/mlsw/types'
import type { CustomSWRConfiguration } from '@/types/common'
import type { MlswExportType } from '@/pages/mlsw/types'
import { toSearchBody } from './to-search-body'

const EXPORT_EXT: Record<MlswExportType, string> = {
  excel: 'xlsx',
  csv: 'csv'
}

/** Baixa um blob como arquivo nomeado. */
const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

/**
 * @param params filtros ativos da listagem, no formato `atributo[operador]`;
 * são os mesmos que o export recebe, para o arquivo ter as linhas da tela
 * @returns `mutate` dispara a busca; não roda sozinha, a tela chama quando os
 * filtros mudam
 */
export const useSearchMlswRentsService = (params: any) => {
  const { data, mutate, ...rest } = useMutate('/mlsw-rents/search', 'POST')

  const searchRents = async () =>
    (await mutate({ data: toSearchBody(params) })) as
      | IMlswRentListResponse
      | undefined

  return { data: data as IMlswRentListResponse, mutate: searchRents, ...rest }
}

/** A reserva com os passos, na ordem em que aconteceram no equipamento */
export const useGetMlswRentDetailService = (
  rentId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `/mlsw-rents/${rentId}` },
    undefined,
    { enabled: !!rentId, ...options }
  )

  return { data: data as IMlswRentDetail, ...rest }
}

export const useGetMlswRentFiltersService = () => {
  const { data, ...rest } = useGet({ url: '/mlsw-rents/search/filters' })

  return { data: data as IMlswSearchDescriptor, ...rest }
}

/**
 * A reserva de um box, pelo id que o equipamento gerou.
 *
 * O status do equipamento devolve `rentDeviceId`, e a reserva no servidor é
 * endereçável por ele (`deviceId`, com operador `eq`). É por aqui que o painel
 * chega à senha, que o contrato do MLSW mantém fora do status (§4).
 */
export const useGetMlswRentByDeviceIdService = (
  deviceId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `/mlsw-rents/search?deviceId=${deviceId ?? ''}`,
      method: 'POST',
      data: {
        limit: 1,
        offset: 0,
        filters: [{ attribute: 'deviceId', operator: 'eq', value: deviceId }]
      }
    },
    undefined,
    { enabled: !!deviceId, ...options }
  )

  return { data: (data as IMlswRentListResponse)?.data?.[0], ...rest }
}

/**
 * Export do conjunto filtrado.
 *
 * `limit` e `offset` saem do corpo de propósito: o arquivo é o conjunto inteiro
 * que casa com o filtro, não a página que está na tela. Na querystring fica só
 * o formato do arquivo.
 */
export const useExportMlswRentsService = () => {
  const { mutate, ...rest } = useMutate('/mlsw-rents/search', 'POST')

  const exportRents = async (
    type: MlswExportType,
    filters?: Record<string, any>
  ) => {
    const body = toSearchBody(filters)

    delete body.limit
    delete body.offset

    const blob = (await mutate({
      responseType: 'blob',
      data: body,
      params: { export: EXPORT_EXT[type] }
    })) as Blob | undefined

    if (!blob) return

    downloadBlob(
      blob,
      `${dayjs().format('YYYYMMDDHHmm')}_RESERVAS_MLSW.${EXPORT_EXT[type]}`
    )
  }

  return { mutate: exportRents, ...rest }
}
