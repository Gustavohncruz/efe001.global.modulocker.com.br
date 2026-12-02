import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import axiosInstance from '../axios'
import { appDataStore, applySession, clearSession, currentSessionEpoch } from '@/store'
import type { ILoginResponse } from '@/pages/authentication/types'

const sessionOf = (token: string) =>
  ({
    id: 'user-1',
    name: 'Fulano',
    phone: '11999999999',
    tokens: { auth: token, refresh: 'rtk-1' },
    accounts: [{ id: 'acc', type: 'backoffice', description: null, profile: 'admin' }],
    currentAccount: { id: 'acc', type: 'backoffice', pages: [], endpoints: [] },
    brokerAccess: null
  }) as unknown as ILoginResponse

const bearer = (config: InternalAxiosRequestConfig) => String(config.headers?.['Authorization'] ?? '')

type Reply = (config: InternalAxiosRequestConfig) => { status: number; data?: unknown }

// O interceptor reusa o mesmo config no retry: guarda o que saiu em cada chamada
const calls: { method?: string; url?: string; auth: string }[] = []
let reply: Reply

const adapter: AxiosAdapter = async (config) => {
  calls.push({ method: config.method, url: config.url, auth: bearer(config) })
  const { status, data } = reply(config)
  const response = { status, data, headers: {}, config, statusText: String(status) }
  if (status >= 400) {
    const error: any = new Error(`status ${status}`)
    error.config = config
    error.response = response
    throw error
  }
  return response
}

const refreshes = () => calls.filter((c) => c.method === 'put' && c.url?.endsWith('/login')).length

describe('axios: 401 e refresh', () => {
  beforeAll(() => {
    axiosInstance.defaults.adapter = adapter
  })

  beforeEach(() => {
    calls.length = 0
    clearSession()
    applySession(sessionOf('tk-1'), currentSessionEpoch())
  })

  it('401 de um token já renovado repete com o token atual, sem novo refresh', async () => {
    // outro request já renovou: a store tem tk-2, este saiu com tk-1
    applySession(sessionOf('tk-2'), currentSessionEpoch())
    reply = (config) => (bearer(config) === 'Bearer tk-2' ? { status: 200, data: { ok: true } } : { status: 401 })

    const res = await axiosInstance.get('/items', { headers: { Authorization: 'Bearer tk-1' } })

    expect(res.data).toEqual({ ok: true })
    expect(refreshes()).toBe(0)
    expect(calls.map((c) => c.auth)).toEqual(['Bearer tk-1', 'Bearer tk-2'])
  })

  it('vários 401 ao mesmo tempo fazem um refresh só', async () => {
    reply = (config) => {
      if (config.method === 'put') return { status: 200, data: sessionOf('tk-2') }
      return bearer(config) === 'Bearer tk-2' ? { status: 200, data: { ok: true } } : { status: 401 }
    }

    const results = await Promise.all(
      Array.from({ length: 5 }, () => axiosInstance.get('/items', { headers: { Authorization: 'Bearer tk-1' } }))
    )

    expect(results.every((r) => (r.data as any).ok)).toBe(true)
    expect(refreshes()).toBe(1)
    expect(appDataStore.getState().tk).toBe('tk-2')
  })

  it('401 do próprio refresh não entra em loop: um PUT, limpa a sessão e rejeita', async () => {
    reply = () => ({ status: 401 })

    await expect(axiosInstance.get('/items', { headers: { Authorization: 'Bearer tk-1' } })).rejects.toBeTruthy()

    expect(refreshes()).toBe(1)
    expect(calls).toHaveLength(2)
    expect(appDataStore.getState().tk).toBeNull()
  })

  it('o request repetido que volta 401 de novo não pede outro refresh', async () => {
    reply = (config) => (config.method === 'put' ? { status: 200, data: sessionOf('tk-2') } : { status: 401 })

    await expect(axiosInstance.get('/items', { headers: { Authorization: 'Bearer tk-1' } })).rejects.toBeTruthy()

    expect(refreshes()).toBe(1)
    expect(calls).toHaveLength(3)
  })
})
