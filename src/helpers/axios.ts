import Axios from 'axios'
import { appDataStore } from '@/store'
import { applySession, clearSession, currentSessionEpoch } from '@/store'
import type { ILoginResponse } from '@/pages/authentication/types'

const axiosInstance = Axios.create({
  baseURL: process.env.BASE_URL,
  timeout: 30000,
  paramsSerializer: (params) => {
    let result = ''
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined) return

      if (key === 'order') {
        result += `${key}[${Object.keys(params[key])[0]}]=${Object.values(params[key])[0]
          }&`
      } else if (typeof params[key] === 'string') {
        result += `${key}=${params[key].replace(' ', '%20')}&`
      } else {
        result += `${key}=${params[key]}&`
      }
    })
    if (result.endsWith('&')) {
      return result.substring(0, result.length - 1).trim()
    }
    return result.substring(0, result.length).trim()
  },
})

let pendingRefresh: Promise<ILoginResponse | null> | null = null

const requestRefresh = async (): Promise<ILoginResponse | null> => {
  const { rtk } = appDataStore.getState()

  if (!rtk) return null

  const epoch = currentSessionEpoch()

  try {
    const { data } = await axiosInstance.put<ILoginResponse>(
      '/login',
      {},
      { headers: { 'refresh-token': rtk } }
    )

    applySession(data, epoch)

    return data
  } catch {
    return null
  }
}

/**
 * @returns a sessão renovada pelo `PUT /login`, ou `null` quando o refresh
 * falhou; só é gravada nas stores se a sessão não tiver sido trocada nesse
 * meio tempo. Chamadas concorrentes compartilham a mesma requisição, porque o
 * refresh token é rotativo e um segundo PUT reprovaria o primeiro.
 */
export const refreshSession = (): Promise<ILoginResponse | null> => {
  if (!pendingRefresh) {
    pendingRefresh = requestRefresh().finally(() => {
      pendingRefresh = null
    })
  }

  return pendingRefresh
}

axiosInstance.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.endsWith('/login')
    ) {
      originalRequest._retry = true

      // Saiu com um token que outro request já renovou: repete com o atual em vez de
      // pedir outro refresh (cada refresh a mais derrubaria os requests ainda em voo)
      const current = appDataStore.getState().tk
      const sent = String(originalRequest.headers?.['Authorization'] ?? '').replace(/^Bearer /, '')
      if (current && sent && sent !== current) {
        originalRequest.headers['Authorization'] = `Bearer ${current}`
        return axiosInstance(originalRequest)
      }

      const session = await refreshSession()
      const { tk } = appDataStore.getState()

      if (!session || !tk) {
        clearSession()
        return Promise.reject(error)
      }

      originalRequest.headers['Authorization'] = `Bearer ${tk}`

      return axiosInstance(originalRequest)
    }

    return Promise.reject(error)
  }
)

export default axiosInstance
