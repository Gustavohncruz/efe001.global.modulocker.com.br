/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import useSWR from 'swr'
import useSWRMutation from 'swr/mutation'
import type { SWRMutationConfiguration } from 'swr/mutation'
import type { SWRResponse } from 'swr'
import Axios from 'axios'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import type { CustomSWRConfiguration } from '@/types/common'
import { appDataStore, loginStore, sessionSignal } from '@/store'
import axiosInstance from '@/helpers/axios'
import { navigateTo } from '@/helpers/navigation'
import { registerPermissionError } from '@/helpers/permission-errors'
import { MESSAGES } from '../constants'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
interface UseHttpRequestResult<Data = any, Error = any>
  extends SWRResponse<Data, Error> {
  isFetched: boolean
}

const base_URL = process.env.BASE_URL

export const getAuthorizationHeader = () => {
  const token = appDataStore.getState().tk

  if (!token) return {}
  return { Authorization: `Bearer ${token}` }
}

interface FetcherProps {
  config: AxiosRequestConfig
  method?: HttpMethod
  normalizer?: <T, R>(data: T) => R
  options?: CustomSWRConfiguration | SWRMutationConfiguration<any, any>
}

const fetcher = async <Data = any>({
  config,
  method = 'GET',
  normalizer,
  options,
}: FetcherProps): Promise<Data> => {
  try {
    const response: AxiosResponse<Data> = await axiosInstance.request({
      method,
      ...config,
      signal: config?.signal ?? sessionSignal(),
      headers: { ...getAuthorizationHeader(), ...config?.headers },
    })

    if (response.status === 204) {
      return [] as Data
    }

    return normalizer ? normalizer(response.data) : response.data
  } catch (error: any) {
    if (Axios.isCancel(error)) throw error

    options?.onError
      ? options.onError(error, error.code, options as any)
      : handleError(error, config)
    throw error
  }
}

const PERMISSION_ERROR_PATH = '/erro/permissao'
const LOGIN_PATH = '/authentication/login'

const redirectTo = (path: string) => {
  if (window.location.pathname === path) return

  if (!navigateTo(path)) {
    window.location.pathname = path
  }
}

const SILENT_ERROR_ENDPOINTS = [
  'contract/pending/size',
  'platform-notifications/unread-count'
]

const isSilentErrorEndpoint = (url?: string) =>
  !!url && SILENT_ERROR_ENDPOINTS.some((endpoint) => url.includes(endpoint))

const handleError = (error: any, config: any) => {
  if (Axios.isCancel(error)) return
  if (isSilentErrorEndpoint(config?.url)) return

  if (!error.response) {
    if (!navigator.onLine) {
      return toast.error('Verifique a sua conexão com a internet.')
    } else if (error.code === 'ECONNABORTED') {
      if (error.message.includes('timeout')) {
        return toast.error(
          'A conexão com o servidor expirou. Por favor, verifique sua conexão com a internet e tente novamente.'
        )
      }

      return toast.error(
        'Falha ao enviar a solicitação. Tente novamente mais tarde.'
      )
    } else if (error.code === 'ERR_NETWORK') {
      return toast.error('Verifique a sua conexão com a internet.')
    }
  }

  const { status } = error.response ?? {}

  if (status === undefined) {
    return toast.error(MESSAGES.error.fetch)
  }

  if (String(status).startsWith('5')) {
    return toast.error('Erro interno do servidor.')
  }

  if (config.url.includes('viacep')) return

  if (status === 403 && !config.url.endsWith('/login')) {
    if (appDataStore.getState().accountSwitch !== 'idle') return

    registerPermissionError(
      error.config?.method ?? config?.method,
      error.config?.url ?? config?.url
    )

    redirectTo(PERMISSION_ERROR_PATH)
    return
  }

  if (status === 401 && !config.url.endsWith('/login')) {
    toast.error('Você não tem permissão para acessar esta funcionalidade.')
    redirectTo(LOGIN_PATH)
    return
  }

  if (status === 400 && config.url.includes('payment/settings')) {
    return toast.error('Dados inválidos.')
  }

  toast.error(error?.response?.data?.message ?? MESSAGES.error.fetch)
}

/**
 * @returns `false` enquanto a sessão está sendo trocada ou as duas stores ainda
 * discordam da conta corrente — nenhuma requisição deve sair nesse intervalo,
 * porque sairia com o token da conta anterior
 */
const useSessionReady = () => {
  const accountType = loginStore((state) => state.currAccount?.type)
  const sessionAccountType = appDataStore((state) => state.accountType)
  const accountSwitch = appDataStore((state) => state.accountSwitch)

  return (
    !!accountType &&
    accountType === sessionAccountType &&
    accountSwitch === 'idle'
  )
}

const useGet = <Data = any, Error = any>(
  config: AxiosRequestConfig,
  normalizer?: <T, R>(data: T) => R,
  options?: CustomSWRConfiguration
): UseHttpRequestResult<Data, Error> => {
  const user = loginStore((state) => state.user?.id)
  const sessionReady = useSessionReady()
  const configParams = config.params ? JSON.stringify(config.params) : ''
  const configData = config.data ? JSON.stringify(config.data) : ''

  const enabled = (options?.enabled ?? true) && (options?.public || sessionReady)
  const key = enabled ? `${config.url}${configParams}${configData}` : ''

  if (config.headers) {
    // eslint-disable-next-line react-hooks/immutability
    config.headers.user = user
  }

  const [isFetched, setIsFetched] = useState(false)
  const { data, error, isValidating, mutate, isLoading } = useSWR<Data, Error>(
    key,
    () => fetcher({ config, normalizer, options }),
    {
      shouldRetryOnError: false,
      revalidateOnFocus: false,
      ...options,
    }
  )

  useEffect(() => {
    if (data !== undefined || error !== undefined) {
      setIsFetched(true)
    }
  }, [data, error])

  return {
    data,
    error,
    isValidating,
    isFetched,
    mutate,
    isLoading,
  }
}

const useMutate = <Data = any, Error = any>(
  endpoint: string,
  method: HttpMethod,
  normalizer?: <T, R>(data: T) => R,
  options?: SWRMutationConfiguration<Data, Error>
) => {
  const user = loginStore((state) => state.user?.id)

  const { trigger, data, isMutating, error } = useSWRMutation(
    `${base_URL}${endpoint}`,
    async (url: string, { arg }: any) => {
      if (user && !url.includes('viacep')) {
        if (arg.headers) {
          arg.headers.user = user
        } else {
          arg.headers = { user }
        }
      }

      return fetcher({ config: { url, ...arg }, method, normalizer, options })
    },
    options
  )

  const mutate = async (config: AxiosRequestConfig) =>
    await trigger(config as any)

  return { mutate, data, isLoading: isMutating, error }
}

export { useGet, useMutate, useSessionReady, handleError }
