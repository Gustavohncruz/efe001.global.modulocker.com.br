/* eslint-disable @typescript-eslint/no-explicit-any */

import useSWR from 'swr'
import { handleError, useGet, useSessionReady } from '@/hooks/useHttpRequest'
import type {
  IWppKpis,
  IWppMessage,
  IWppMessageDetail,
  WppKpiWindow
} from '@/pages/whatsapp/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'
import { fetchWppMessagesPage } from './messages-union'

// Prefixo do read-model wpp-insights no gateway (serviço ews003).
const BASE = '/wpp-insights'

/**
 * KPIs do read-model. É a **única** fonte dos indicadores da seção WhatsApp do
 * Status do Parque: indicador novo é campo novo no payload, nunca uma segunda
 * requisição.
 */
export const useGetWppKpisService = (
  window: WppKpiWindow,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/kpis`, params: { window } },
    undefined,
    options
  )

  return { data: data as { data: IWppKpis } | undefined, ...rest }
}

/**
 * Listagem paginada. Não usa `useGet` porque um filtro `in` pode exigir mais de
 * uma request — ver a nota em `messages-union`, que é quem resolve isso e monta
 * a página. Sem filtro `in` continua sendo uma request só.
 */
export const useGetWppMessagesService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const sessionReady = useSessionReady()

  const url = `${BASE}/messages`
  const enabled = (options?.enabled ?? true) && sessionReady
  const key = enabled ? `${url}${JSON.stringify(params ?? {})}` : ''

  const { data, error, isLoading, isValidating, mutate } = useSWR(
    key,
    async () => {
      try {
        return await fetchWppMessagesPage(url, params ?? {})
      } catch (error: any) {
        if (options?.onError) {
          options.onError(error, key, options as any)
        } else {
          handleError(error, { url })
        }
        throw error
      }
    },
    {
      shouldRetryOnError: false,
      revalidateOnFocus: false,
      ...options
    }
  )

  return {
    data: data as {
      data: IWppMessage[]
      info: PaginationInfo
    },
    error,
    isLoading,
    isValidating,
    mutate
  }
}

export const useGetWppMessageDetailService = (
  messageId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${BASE}/messages/${messageId}` },
    undefined,
    { ...options, enabled: !!messageId && (options?.enabled ?? true) }
  )

  return { data: data as { data: IWppMessageDetail }, ...rest }
}
