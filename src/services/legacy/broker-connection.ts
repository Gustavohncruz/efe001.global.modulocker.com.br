/* eslint-disable @typescript-eslint/no-explicit-any */

import dayjs from 'dayjs'
import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { loginStore } from '@/store'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo,
} from '@/types/common'
import type {
  BrokerExportType,
  IConnectionLogResponse,
} from '@/pages/legacy/types'

const EXPORT_EXT: Record<BrokerExportType, string> = {
  excel: 'xlsx',
  csv: 'csv',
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

const omit = (obj: Record<string, any>, keys: string[]) => {
  const result = { ...obj }
  for (const key of keys) delete result[key]
  return result
}

/** Log de conexão dos modulockers com o broker (paginado). */
export const useGetBrokerConnectionLog = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { data, ...rest } = useGet(
    {
      url: `/connectionlog/${accountType}`,
      params,
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IConnectionLogResponse[]
      info: PaginationInfo
    },
    ...rest,
  }
}

/** Exporta o log de conexão filtrado (xlsx/csv). */
export const useExportBrokerConnectionLog = () => {
  const accountType = loginStore((state) => state.currAccount?.type)

  const { mutate, ...rest } = useMutate(
    `/connectionlog/${accountType}/export/:type`,
    'GET'
  )

  const exportBrokerConnectionLog = async (
    type: BrokerExportType,
    filters: Record<string, any>,
    suffix?: string
  ) => {
    const blob = (await mutate({
      url: `/connectionlog/${accountType}/export/${type}`,
      // A exportação ignora a paginação: leva o recorte inteiro do filtro.
      params: omit(filters, ['limit', 'offset']),
      responseType: 'blob',
    })) as Blob | undefined

    if (!blob) return

    // Nome no padrão AAAAMMDDHHmm_<sufixo>.<ext>
    const timestamp = dayjs().format('YYYYMMDDHHmm')
    downloadBlob(
      blob,
      `${timestamp}_${suffix || 'CONEXAO_BROKER'}.${EXPORT_EXT[type]}`
    )
  }

  return { mutate: exportBrokerConnectionLog, ...rest }
}
